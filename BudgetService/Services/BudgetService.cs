using Microsoft.EntityFrameworkCore;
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

    public BudgetServiceImpl(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IEnumerable<ExpenseDto>> GetExpensesAsync(int planId)
    {
        return await _db.Expenses
            .Where(e => e.TravelPlanId == planId)
            .OrderByDescending(e => e.Date)
            .Select(e => MapToDto(e))
            .ToListAsync();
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
        return MapToDto(expense);
    }

    public async Task<bool> DeleteExpenseAsync(int planId, int id)
    {
        var expense = await _db.Expenses
            .FirstOrDefaultAsync(e => e.Id == id && e.TravelPlanId == planId);

        if (expense == null) return false;

        _db.Expenses.Remove(expense);
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<BudgetSummaryDto> GetBudgetSummaryAsync(int planId, decimal totalBudget)
    {
        var expenses = await _db.Expenses
            .Where(e => e.TravelPlanId == planId)
            .ToListAsync();

        var totalExpenses = expenses.Sum(e => e.Amount);

        var byCategory = expenses
            .GroupBy(e => e.Category)
            .ToDictionary(g => g.Key, g => g.Sum(e => e.Amount));

        return new BudgetSummaryDto
        {
            TotalBudget = totalBudget,
            TotalExpenses = totalExpenses,
            RemainingBudget = totalBudget - totalExpenses,
            ExpensesByCategory = byCategory
        };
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