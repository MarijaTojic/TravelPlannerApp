using Microsoft.EntityFrameworkCore;
using TravelPlanService.Data;
using TravelPlanService.DTOs;
using TravelPlanService.Models;

namespace TravelPlanService.Services;

public interface ITravelPlanService
{
    // Travel Plans
    Task<IEnumerable<TravelPlanDto>> GetAllAsync(int userId);
    Task<TravelPlanDto?> GetByIdAsync(int id, int userId);
    Task<TravelPlanDto> CreateAsync(CreateTravelPlanDto dto, int userId);
    Task<TravelPlanDto?> UpdateAsync(int id, UpdateTravelPlanDto dto, int userId);
    Task<bool> DeleteAsync(int id, int userId);

    // Destinations
    Task<IEnumerable<DestinationDto>> GetDestinationsAsync(int planId, int userId);
    Task<DestinationDto?> CreateDestinationAsync(int planId, CreateDestinationDto dto, int userId);
    Task<DestinationDto?> UpdateDestinationAsync(int planId, int id, CreateDestinationDto dto, int userId);
    Task<bool> DeleteDestinationAsync(int planId, int id, int userId);

    // Activities
    Task<IEnumerable<ActivityDto>> GetActivitiesAsync(int planId, int userId);
    Task<ActivityDto?> CreateActivityAsync(int planId, CreateActivityDto dto, int userId);
    Task<ActivityDto?> UpdateActivityAsync(int planId, int id, CreateActivityDto dto, int userId);
    Task<bool> DeleteActivityAsync(int planId, int id, int userId);

    // Checklist
    Task<IEnumerable<ChecklistItemDto>> GetChecklistAsync(int planId, int userId);
    Task<ChecklistItemDto?> CreateChecklistItemAsync(int planId, CreateChecklistItemDto dto, int userId);
    Task<ChecklistItemDto?> UpdateChecklistItemAsync(int planId, int id, CreateChecklistItemDto dto, int userId);
    Task<bool> DeleteChecklistItemAsync(int planId, int id, int userId);

    // Sharing
    Task<ShareResponseDto?> GenerateShareLinkAsync(int planId, string accessType, int userId);
    Task<object?> GetSharedPlanAsync(string token);

    Task<ActivityDto?> UpdateActivitySharedAsync(string token, int activityId, SharedActivityUpdateDto dto);
}

public class TravelPlanServiceImpl : ITravelPlanService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public TravelPlanServiceImpl(AppDbContext db, IConfiguration config)
    {
        _db = db;
        _config = config;
    }

    // ── Travel Plans ─────────────────────────────────────

    public async Task<IEnumerable<TravelPlanDto>> GetAllAsync(int userId)
    {
        var plans = await _db.TravelPlans
            .Where(t => t.UserId == userId)
            .Include(t => t.Destinations)
            .OrderByDescending(t => t.StartDate)
            .ToListAsync();

        return plans.Select(t => MapPlanToDto(t));
    }

    public async Task<TravelPlanDto?> GetByIdAsync(int id, int userId)
    {
        var plan = await _db.TravelPlans
            .Include(t => t.Destinations)
            .Include(t => t.Activities)
            .Include(t => t.ChecklistItems)
            .FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);

        return plan == null ? null : MapPlanToDto(plan, includeAll: true);
    }

    public async Task<TravelPlanDto> CreateAsync(CreateTravelPlanDto dto, int userId)
    {
        var plan = new TravelPlan
        {
            Name = dto.Name,
            Description = dto.Description,
            StartDate = dto.StartDate,
            EndDate = dto.EndDate,
            Budget = dto.Budget,
            Notes = dto.Notes,
            Status = "planning",
            UserId = userId,
            CreatedAt = DateTime.UtcNow
        };

        _db.TravelPlans.Add(plan);
        await _db.SaveChangesAsync();
        return MapPlanToDto(plan);
    }

    public async Task<TravelPlanDto?> UpdateAsync(int id, UpdateTravelPlanDto dto, int userId)
    {
        var plan = await _db.TravelPlans.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
        if (plan == null) return null;

        plan.Name = dto.Name;
        plan.Description = dto.Description;
        plan.StartDate = dto.StartDate;
        plan.EndDate = dto.EndDate;
        plan.Budget = dto.Budget;
        plan.Notes = dto.Notes;
        plan.Status = dto.Status;

        await _db.SaveChangesAsync();
        return MapPlanToDto(plan);
    }

    public async Task<bool> DeleteAsync(int id, int userId)
    {
        var plan = await _db.TravelPlans.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
        if (plan == null) return false;

        _db.TravelPlans.Remove(plan);
        await _db.SaveChangesAsync();
        return true;
    }

    // ── Destinations ─────────────────────────────────────

    public async Task<IEnumerable<DestinationDto>> GetDestinationsAsync(int planId, int userId)
    {
        var owned = await OwnsPlanAsync(planId, userId);
        if (!owned) return Enumerable.Empty<DestinationDto>();

        var list = await _db.Destinations
            .Where(d => d.TravelPlanId == planId)
            .OrderBy(d => d.ArrivalDate)
            .ToListAsync();
        return list.Select(d => MapDestToDto(d));
    }

    public async Task<DestinationDto?> CreateDestinationAsync(int planId, CreateDestinationDto dto, int userId)
    {
        if (!await OwnsPlanAsync(planId, userId)) return null;

        var dest = new Destination
        {
            TravelPlanId = planId,
            Name = dto.Name,
            Location = dto.Location,
            ArrivalDate = dto.ArrivalDate,
            DepartureDate = dto.DepartureDate,
            Description = dto.Description,
            Notes = dto.Notes
        };

        _db.Destinations.Add(dest);
        await _db.SaveChangesAsync();
        return MapDestToDto(dest);
    }

    public async Task<DestinationDto?> UpdateDestinationAsync(int planId, int id, CreateDestinationDto dto, int userId)
    {
        if (!await OwnsPlanAsync(planId, userId)) return null;

        var dest = await _db.Destinations.FirstOrDefaultAsync(d => d.Id == id && d.TravelPlanId == planId);
        if (dest == null) return null;

        dest.Name = dto.Name;
        dest.Location = dto.Location;
        dest.ArrivalDate = dto.ArrivalDate;
        dest.DepartureDate = dto.DepartureDate;
        dest.Description = dto.Description;
        dest.Notes = dto.Notes;

        await _db.SaveChangesAsync();
        return MapDestToDto(dest);
    }

    public async Task<bool> DeleteDestinationAsync(int planId, int id, int userId)
    {
        if (!await OwnsPlanAsync(planId, userId)) return false;

        var dest = await _db.Destinations.FirstOrDefaultAsync(d => d.Id == id && d.TravelPlanId == planId);
        if (dest == null) return false;

        _db.Destinations.Remove(dest);
        await _db.SaveChangesAsync();
        return true;
    }

    // ── Activities ───────────────────────────────────────

    public async Task<IEnumerable<ActivityDto>> GetActivitiesAsync(int planId, int userId)
    {
        var owned = await OwnsPlanAsync(planId, userId);
        if (!owned) return Enumerable.Empty<ActivityDto>();

        var list = await _db.Activities
            .Where(a => a.TravelPlanId == planId)
            .OrderBy(a => a.Date).ThenBy(a => a.Time)
            .ToListAsync();
        return list.Select(a => MapActivityToDto(a));
    }

    public async Task<ActivityDto?> CreateActivityAsync(int planId, CreateActivityDto dto, int userId)
    {
        if (!await OwnsPlanAsync(planId, userId)) return null;

        var activity = new Activity
        {
            TravelPlanId = planId,
            DestinationId = dto.DestinationId,
            Name = dto.Name,
            Date = dto.Date,
            Time = dto.Time,
            Location = dto.Location,
            Description = dto.Description,
            EstimatedCost = dto.EstimatedCost,
            Status = dto.Status,
            Latitude = dto.Latitude,
            Longitude = dto.Longitude
        };

        _db.Activities.Add(activity);
        await _db.SaveChangesAsync();
        return MapActivityToDto(activity);
    }

    public async Task<ActivityDto?> UpdateActivityAsync(int planId, int id, CreateActivityDto dto, int userId)
    {
        if (!await OwnsPlanAsync(planId, userId)) return null;

        var activity = await _db.Activities.FirstOrDefaultAsync(a => a.Id == id && a.TravelPlanId == planId);
        if (activity == null) return null;

        activity.Name = dto.Name;
        activity.Date = dto.Date;
        activity.Time = dto.Time;
        activity.Location = dto.Location;
        activity.Description = dto.Description;
        activity.EstimatedCost = dto.EstimatedCost;
        activity.Status = dto.Status;
        activity.DestinationId = dto.DestinationId;
        activity.Latitude = dto.Latitude;
        activity.Longitude = dto.Longitude;

        await _db.SaveChangesAsync();
        return MapActivityToDto(activity);
    }

    public async Task<bool> DeleteActivityAsync(int planId, int id, int userId)
    {
        if (!await OwnsPlanAsync(planId, userId)) return false;

        var activity = await _db.Activities.FirstOrDefaultAsync(a => a.Id == id && a.TravelPlanId == planId);
        if (activity == null) return false;

        _db.Activities.Remove(activity);
        await _db.SaveChangesAsync();
        return true;
    }

    // ── Checklist ────────────────────────────────────────

    public async Task<IEnumerable<ChecklistItemDto>> GetChecklistAsync(int planId, int userId)
    {
        var owned = await OwnsPlanAsync(planId, userId);
        if (!owned) return Enumerable.Empty<ChecklistItemDto>();

        var list = await _db.ChecklistItems
            .Where(c => c.TravelPlanId == planId)
            .OrderBy(c => c.Category).ThenBy(c => c.Id)
            .ToListAsync();
        return list.Select(c => MapChecklistToDto(c));
    }

    public async Task<ChecklistItemDto?> CreateChecklistItemAsync(int planId, CreateChecklistItemDto dto, int userId)
    {
        if (!await OwnsPlanAsync(planId, userId)) return null;

        var item = new ChecklistItem
        {
            TravelPlanId = planId,
            Name = dto.Name,
            IsCompleted = dto.IsCompleted,
            Category = dto.Category
        };

        _db.ChecklistItems.Add(item);
        await _db.SaveChangesAsync();
        return MapChecklistToDto(item);
    }

    public async Task<ChecklistItemDto?> UpdateChecklistItemAsync(int planId, int id, CreateChecklistItemDto dto, int userId)
    {
        if (!await OwnsPlanAsync(planId, userId)) return null;

        var item = await _db.ChecklistItems.FirstOrDefaultAsync(c => c.Id == id && c.TravelPlanId == planId);
        if (item == null) return null;

        item.Name = dto.Name;
        item.IsCompleted = dto.IsCompleted;
        item.Category = dto.Category;

        await _db.SaveChangesAsync();
        return MapChecklistToDto(item);
    }

    public async Task<bool> DeleteChecklistItemAsync(int planId, int id, int userId)
    {
        if (!await OwnsPlanAsync(planId, userId)) return false;

        var item = await _db.ChecklistItems.FirstOrDefaultAsync(c => c.Id == id && c.TravelPlanId == planId);
        if (item == null) return false;

        _db.ChecklistItems.Remove(item);
        await _db.SaveChangesAsync();
        return true;
    }

    // ── Sharing ──────────────────────────────────────────

    public async Task<ShareResponseDto?> GenerateShareLinkAsync(int planId, string accessType, int userId)
    {
        if (!await OwnsPlanAsync(planId, userId)) return null;

        var token = Guid.NewGuid().ToString("N");
        var frontendUrl = _config["FrontendUrl"] ?? "http://localhost:5173";

        var shareToken = new ShareToken
        {
            TravelPlanId = planId,
            Token = token,
            AccessType = accessType,
            CreatedAt = DateTime.UtcNow,
            ExpiresAt = DateTime.UtcNow.AddDays(30)
        };

        _db.ShareTokens.Add(shareToken);
        await _db.SaveChangesAsync();

        var shareUrl = $"{frontendUrl}/shared/{token}";

        return new ShareResponseDto
        {
            Token = token,
            AccessType = accessType,
            ShareUrl = shareUrl,
            QrCodeUrl = $"https://api.qrserver.com/v1/create-qr-code/?size=200x200&data={Uri.EscapeDataString(shareUrl)}"
        };
    }

    public async Task<object?> GetSharedPlanAsync(string token)
    {
        var shareToken = await _db.ShareTokens
            .Include(s => s.TravelPlan)
                .ThenInclude(t => t.Destinations)
            .Include(s => s.TravelPlan)
                .ThenInclude(t => t.Activities)
            .FirstOrDefaultAsync(s => s.Token == token);

        if (shareToken == null) return null;
        if (shareToken.ExpiresAt.HasValue && shareToken.ExpiresAt < DateTime.UtcNow) return null;

        return new
        {
            plan = MapPlanToDto(shareToken.TravelPlan, includeAll: true),
            accessType = shareToken.AccessType
        };
    }

    public async Task<ActivityDto?> UpdateActivitySharedAsync(string token, int activityId, SharedActivityUpdateDto dto)
    {
       
        var shareToken = await _db.ShareTokens
            .FirstOrDefaultAsync(s => s.Token == token);

        if (shareToken == null) return null;
        if (shareToken.ExpiresAt.HasValue && shareToken.ExpiresAt < DateTime.UtcNow) return null;
        if (!string.Equals(shareToken.AccessType, "edit", StringComparison.OrdinalIgnoreCase)) return null;

       
        var activity = await _db.Activities
            .FirstOrDefaultAsync(a => a.Id == activityId && a.TravelPlanId == shareToken.TravelPlanId);
        if (activity == null) return null;

        
        activity.Name = dto.Name;
        activity.Time = dto.Time;
        activity.Location = dto.Location;
        activity.Description = dto.Description;
        activity.Status = dto.Status;
        activity.EstimatedCost = dto.EstimatedCost;

        await _db.SaveChangesAsync();
        return MapActivityToDto(activity);
    }

    // ── Helpers ──────────────────────────────────────────

    private async Task<bool> OwnsPlanAsync(int planId, int userId)
    {
        return await _db.TravelPlans.AnyAsync(t => t.Id == planId && t.UserId == userId);
    }

    private static TravelPlanDto MapPlanToDto(TravelPlan t, bool includeAll = false) => new()
    {
        Id = t.Id,
        Name = t.Name,
        Description = t.Description,
        StartDate = t.StartDate,
        EndDate = t.EndDate,
        Budget = t.Budget,
        Notes = t.Notes,
        Status = t.Status,
        UserId = t.UserId,
        Destinations = includeAll ? t.Destinations.Select(MapDestToDto).ToList() : new(),
        Activities = includeAll ? t.Activities.Select(MapActivityToDto).ToList() : new()
    };

    private static DestinationDto MapDestToDto(Destination d) => new()
    {
        Id = d.Id,
        TravelPlanId = d.TravelPlanId,
        Name = d.Name,
        Location = d.Location,
        ArrivalDate = d.ArrivalDate,
        DepartureDate = d.DepartureDate,
        Description = d.Description,
        Notes = d.Notes
    };

    private static ActivityDto MapActivityToDto(Activity a) => new()
    {
        Id = a.Id,
        TravelPlanId = a.TravelPlanId,
        DestinationId = a.DestinationId,
        Name = a.Name,
        Date = a.Date,
        Time = a.Time,
        Location = a.Location,
        Description = a.Description,
        EstimatedCost = a.EstimatedCost,
        Status = a.Status,
        Latitude = a.Latitude,
        Longitude = a.Longitude
    };

    private static ChecklistItemDto MapChecklistToDto(ChecklistItem c) => new()
    {
        Id = c.Id,
        TravelPlanId = c.TravelPlanId,
        Name = c.Name,
        IsCompleted = c.IsCompleted,
        Category = c.Category
    };
}
