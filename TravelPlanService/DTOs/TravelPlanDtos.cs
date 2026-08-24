using System.ComponentModel.DataAnnotations;

namespace TravelPlanService.DTOs;

// ── Travel Plan ──────────────────────────────────────────
public class TravelPlanDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public decimal Budget { get; set; }
    public string Notes { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public int UserId { get; set; }
    public List<DestinationDto> Destinations { get; set; } = new();
    public List<ActivityDto> Activities { get; set; } = new();
}

public class CreateTravelPlanDto
{
    [Required(ErrorMessage = "Naziv je obavezan")]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Datum polaska je obavezan")]
    public DateTime StartDate { get; set; }

    [Required(ErrorMessage = "Datum povratka je obavezan")]
    public DateTime EndDate { get; set; }

    [Range(0, double.MaxValue, ErrorMessage = "Budžet ne može biti negativan")]
    public decimal Budget { get; set; }

    public string Notes { get; set; } = string.Empty;
}

public class UpdateTravelPlanDto : CreateTravelPlanDto
{
    public string Status { get; set; } = "planning";
}

// ── Destination ──────────────────────────────────────────
public class DestinationDto
{
    public int Id { get; set; }
    public int TravelPlanId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public DateTime ArrivalDate { get; set; }
    public DateTime DepartureDate { get; set; }
    public string Description { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
}

public class CreateDestinationDto
{
    [Required(ErrorMessage = "Naziv destinacije je obavezan")]
    public string Name { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;

    [Required]
    public DateTime ArrivalDate { get; set; }

    [Required]
    public DateTime DepartureDate { get; set; }

    public string Description { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
}

// ── Activity ─────────────────────────────────────────────
public class ActivityDto
{
    public int Id { get; set; }
    public int TravelPlanId { get; set; }
    public int? DestinationId { get; set; }
    public string Name { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string Time { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal EstimatedCost { get; set; }
    public string Status { get; set; } = string.Empty;
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }
}

public class CreateActivityDto
{
    [Required(ErrorMessage = "Naziv aktivnosti je obavezan")]
    public string Name { get; set; } = string.Empty;

    [Required]
    public DateTime Date { get; set; }

    public string Time { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    [Range(0, double.MaxValue, ErrorMessage = "Trošak ne može biti negativan")]
    public decimal EstimatedCost { get; set; }

    public string Status { get; set; } = "planned";
    public int? DestinationId { get; set; }
    public decimal? Latitude { get; set; }
    public decimal? Longitude { get; set; }
}

public class SharedActivityUpdateDto
{
    [Required, MaxLength(200)]
    public string Name { get; set; } = string.Empty;
    public string Time { get; set; } = string.Empty;
    public string Location { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Status { get; set; } = "planned";
    [Range(0, double.MaxValue)]
    public decimal EstimatedCost { get; set; }
}

// ── Checklist ────────────────────────────────────────────
public class ChecklistItemDto
{
    public int Id { get; set; }
    public int TravelPlanId { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
    public string Category { get; set; } = string.Empty;
}

public class CreateChecklistItemDto
{
    [Required]
    public string Name { get; set; } = string.Empty;
    public bool IsCompleted { get; set; } = false;
    public string Category { get; set; } = "other";
}

// ── Share ─────────────────────────────────────────────────
public class CreateShareDto
{
    [Required]
    public string AccessType { get; set; } = "view";
}

public class ShareResponseDto
{
    public string Token { get; set; } = string.Empty;
    public string AccessType { get; set; } = string.Empty;
    public string ShareUrl { get; set; } = string.Empty;
    public string QrCodeUrl { get; set; } = string.Empty;
}
