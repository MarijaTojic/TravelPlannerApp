using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TravelPlanService.Models;

public class TravelPlan
{
    public int Id { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string Description { get; set; } = string.Empty;

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal Budget { get; set; }

    [MaxLength(2000)]
    public string Notes { get; set; } = string.Empty;

    [MaxLength(20)]
    public string Status { get; set; } = "planning";

    public int UserId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Destination> Destinations { get; set; } = new List<Destination>();
    public ICollection<Activity> Activities { get; set; } = new List<Activity>();
    public ICollection<ChecklistItem> ChecklistItems { get; set; } = new List<ChecklistItem>();
    public ICollection<ShareToken> ShareTokens { get; set; } = new List<ShareToken>();
}

public class Destination
{
    public int Id { get; set; }
    public int TravelPlanId { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(300)]
    public string Location { get; set; } = string.Empty;

    public DateTime ArrivalDate { get; set; }
    public DateTime DepartureDate { get; set; }

    [MaxLength(1000)]
    public string Description { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string Notes { get; set; } = string.Empty;

    public TravelPlan TravelPlan { get; set; } = null!;
}

public class Activity
{
    public int Id { get; set; }
    public int TravelPlanId { get; set; }
    public int? DestinationId { get; set; }

    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public DateTime Date { get; set; }

    [MaxLength(10)]
    public string Time { get; set; } = string.Empty;

    [MaxLength(300)]
    public string Location { get; set; } = string.Empty;

    [MaxLength(1000)]
    public string Description { get; set; } = string.Empty;

    [Column(TypeName = "decimal(18,2)")]
    public decimal EstimatedCost { get; set; }

    [MaxLength(20)]
    public string Status { get; set; } = "planned";

    // Koordinate za mapu
    [Column(TypeName = "decimal(10,7)")]
    public decimal? Latitude { get; set; }

    [Column(TypeName = "decimal(10,7)")]
    public decimal? Longitude { get; set; }

    public TravelPlan TravelPlan { get; set; } = null!;
}

public class ChecklistItem
{
    public int Id { get; set; }
    public int TravelPlanId { get; set; }

    [Required, MaxLength(300)]
    public string Name { get; set; } = string.Empty;

    public bool IsCompleted { get; set; } = false;

    [MaxLength(50)]
    public string Category { get; set; } = "other";

    public TravelPlan TravelPlan { get; set; } = null!;
}

public class ShareToken
{
    public int Id { get; set; }
    public int TravelPlanId { get; set; }

    [Required, MaxLength(100)]
    public string Token { get; set; } = string.Empty;

    [MaxLength(10)]
    public string AccessType { get; set; } = "view";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ExpiresAt { get; set; }

    public TravelPlan TravelPlan { get; set; } = null!;
}
