using Microsoft.EntityFrameworkCore;
using Microsoft.ServiceFabric.Data;
using Microsoft.ServiceFabric.Data.Collections;
using BudgetService.Data;
using BudgetService.DTOs;
using BudgetService.Models;

namespace BudgetService.Services;

public interface IBudgetService
{
    Task<IEnumerable<ExpenseDto>> GetExpensesAsync(int planId);
    Task<ExpenseDto> CreateExpenseAsync(int planId, CreateExpenseDto dto);
    Task<ExpenseDto?> UpdateExpenseAsync(int planId, int id, CreateExpenseDto dto);
    Task<bool> DeleteExpenseAsync(int planId, int id);
    Task<BudgetSummaryDto> GetBudgetSummaryAsync(int planId, decimal totalBudget);
}

public class BudgetServiceImpl : IBudgetService
{
    private readonly AppDbContext _db;
    private readonly IReliableStateManager? _stateManager;
    private const string CacheDictName = "budget_summary_cache";

    public BudgetServiceImpl(AppDbContext db, IReliableStateManager? stateManager = null)
    {
        _db = db;
        _stateManager = stateManager;
    }

    public async Task<IEnumerable<ExpenseDto>> GetExpensesAsync(int planId)
    {
        var list = await _db.Expenses
            .Where(e => e.TravelPlanId == planId)
            .OrderByDescending(e => e.Date)
            .ToListAsync();
        return list.Select(MapToDto);
    }

    public async Task<ExpenseDto> CreateExpenseAsync(int planId, CreateExpenseDto dto)
    {
        var expense = new Expense
        {
            TravelPlanId = planId,
            Name = dto.Name,
            Category = dto.Category,
            Amount = dto.Amount,
            Date = dto.Date,
            Description = dto.Description,
            CreatedAt = DateTime.UtcNow
        };

        _db.Expenses.Add(expense);
        await _db.SaveChangesAsync();

        // Invalidate Reliable Dictionary cache
        await InvalidateCacheAsync(planId);

        return MapToDto(expense);
    }

    public async Task<ExpenseDto?> UpdateExpenseAsync(int planId, int id, CreateExpenseDto dto)
    {
        var expense = await _db.Expenses
            .FirstOrDefaultAsync(e => e.Id == id && e.TravelPlanId == planId);
        if (expense == null) return null;

        expense.Name = dto.Name;
        expense.Category = dto.Category;
        expense.Amount = dto.Amount;
        expense.Date = dto.Date;
        expense.Description = dto.Description;

        await _db.SaveChangesAsync();
        await InvalidateCacheAsync(planId);

        return MapToDto(expense);
    }

    public async Task<bool> DeleteExpenseAsync(int planId, int id)
    {
        var expense = await _db.Expenses
            .FirstOrDefaultAsync(e => e.Id == id && e.TravelPlanId == planId);
        if (expense == null) return false;

        _db.Expenses.Remove(expense);
        await _db.SaveChangesAsync();
        await InvalidateCacheAsync(planId);

        return true;
    }

    public async Task<BudgetSummaryDto> GetBudgetSummaryAsync(int planId, decimal totalBudget)
    {
        // 1. Pokusaj ucitati iz Reliable Dictionary (Stateful cache)
        if (_stateManager != null)
        {
            var cached = await GetFromCacheAsync(planId);
            if (cached != null)
            {
                cached.TotalBudget = totalBudget;
                cached.RemainingBudget = totalBudget - cached.TotalExpenses;
                return cached;
            }
        }

        // 2. Ucitaj iz SQL baze
        var expenses = await _db.Expenses
            .Where(e => e.TravelPlanId == planId)
            .ToListAsync();

        var totalExpenses = expenses.Sum(e => e.Amount);
        var byCategory = expenses
            .GroupBy(e => e.Category)
            .ToDictionary(g => g.Key, g => g.Sum(e => e.Amount));

        var summary = new BudgetSummaryDto
        {
            TotalBudget = totalBudget,
            TotalExpenses = totalExpenses,
            RemainingBudget = totalBudget - totalExpenses,
            ExpensesByCategory = byCategory
        };

        // 3. Sacuvaj u Reliable Dictionary za sljedeci poziv
        if (_stateManager != null)
            await SaveToCacheAsync(planId, summary);

        return summary;
    }

    // ── Reliable Collections (Stateful dio) ──────────────

    private async Task<BudgetSummaryDto?> GetFromCacheAsync(int planId)
    {
        try
        {
            var dict = await _stateManager!
                .GetOrAddAsync<IReliableDictionary<string, string>>(CacheDictName);

            using var tx = _stateManager.CreateTransaction();
            var result = await dict.TryGetValueAsync(tx, $"plan_{planId}");

            if (result.HasValue)
                return System.Text.Json.JsonSerializer
                    .Deserialize<BudgetSummaryDto>(result.Value);
        }
        catch { /* cache miss */ }
        return null;
    }

    private async Task SaveToCacheAsync(int planId, BudgetSummaryDto summary)
    {
        try
        {
            var dict = await _stateManager!
                .GetOrAddAsync<IReliableDictionary<string, string>>(CacheDictName);

            using var tx = _stateManager.CreateTransaction();
            var json = System.Text.Json.JsonSerializer.Serialize(summary);
            await dict.SetAsync(tx, $"plan_{planId}", json);
            await tx.CommitAsync();
        }
        catch { }
    }

    private async Task InvalidateCacheAsync(int planId)
    {
        try
        {
            if (_stateManager == null) return;
            var dict = await _stateManager
                .GetOrAddAsync<IReliableDictionary<string, string>>(CacheDictName);

            using var tx = _stateManager.CreateTransaction();
            await dict.TryRemoveAsync(tx, $"plan_{planId}");
            await tx.CommitAsync();
        }
        catch { }
    }

    private static ExpenseDto MapToDto(Expense e) => new()
    {
        Id = e.Id,
        TravelPlanId = e.TravelPlanId,
        Name = e.Name,
        Category = e.Category,
        Amount = e.Amount,
        Date = e.Date,
        Description = e.Description
    };
}
