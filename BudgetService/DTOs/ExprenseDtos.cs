using System.ComponentModel.DataAnnotations;

namespace BudgetService.DTOs;

public class ExpenseDto
{
    public int Id { get; set; }
    public int TravelPlanId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public DateTime Date { get; set; }
    public string Description { get; set; } = string.Empty;
}

public class CreateExpenseDto
{
    [Required(ErrorMessage = "Naziv troska je obavezan")]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public string Category { get; set; } = "other";

    [Required]
    [Range(0, double.MaxValue, ErrorMessage = "Iznos ne moze biti negativan")]
    public decimal Amount { get; set; }

    [Required]
    public DateTime Date { get; set; }

    public string Description { get; set; } = string.Empty;
}

public class BudgetSummaryDto
{
    public decimal TotalBudget { get; set; }
    public decimal TotalExpenses { get; set; }
    public decimal RemainingBudget { get; set; }
    public Dictionary<string, decimal> ExpensesByCategory { get; set; } = new();
}
