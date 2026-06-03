using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using BudgetService.DTOs;
using BudgetService.Services;

namespace BudgetService.Controllers;

[ApiController]
[Route("api/travel-plans/{planId}/expenses")]
[Authorize]
public class BudgetController : ControllerBase
{
    private readonly IBudgetService _service;

    public BudgetController(IBudgetService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetExpenses(int planId)
    {
        var expenses = await _service.GetExpensesAsync(planId);
        return Ok(expenses);
    }

    [HttpPost]
    public async Task<IActionResult> CreateExpense(int planId, [FromBody] CreateExpenseDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var expense = await _service.CreateExpenseAsync(planId, dto);
        return Ok(expense);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateExpense(int planId, int id, [FromBody] CreateExpenseDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var expense = await _service.UpdateExpenseAsync(planId, id, dto);
        if (expense == null) return NotFound();
        return Ok(expense);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteExpense(int planId, int id)
    {
        var deleted = await _service.DeleteExpenseAsync(planId, id);
        if (!deleted) return NotFound();
        return NoContent();
    }
}

[ApiController]
[Route("api/travel-plans/{planId}/budget-summary")]
[Authorize]
public class BudgetSummaryController : ControllerBase
{
    private readonly IBudgetService _service;

    public BudgetSummaryController(IBudgetService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetSummary(int planId, [FromQuery] decimal totalBudget = 0)
    {
        var summary = await _service.GetBudgetSummaryAsync(planId, totalBudget);
        return Ok(summary);
    }
}