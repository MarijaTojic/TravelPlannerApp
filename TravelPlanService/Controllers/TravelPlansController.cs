using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TravelPlanService.DTOs;
using TravelPlanService.Services;


namespace TravelPlanService.Controllers;

[ApiController]
[Route("api/travel-plans")]
[Authorize]
public class TravelPlansController : ControllerBase
{
    private readonly ITravelPlanService _service;

    public TravelPlansController(ITravelPlanService service)
    {
        _service = service;
    }

    private int GetUserId() => int.Parse(User.FindFirst("userId")!.Value);

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var plans = await _service.GetAllAsync(GetUserId());
        return Ok(plans);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var plan = await _service.GetByIdAsync(id, GetUserId());
        if (plan == null) return NotFound();
        return Ok(plan);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTravelPlanDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        if (dto.EndDate <= dto.StartDate)
            return BadRequest(new { message = "Datum povratka mora biti nakon datuma polaska" });

        var plan = await _service.CreateAsync(dto, GetUserId());
        return CreatedAtAction(nameof(GetById), new { id = plan.Id }, plan);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateTravelPlanDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        if (dto.EndDate <= dto.StartDate)
            return BadRequest(new { message = "Datum povratka mora biti nakon datuma polaska" });

        var plan = await _service.UpdateAsync(id, dto, GetUserId());
        if (plan == null) return NotFound();
        return Ok(plan);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await _service.DeleteAsync(id, GetUserId());
        if (!deleted) return NotFound();
        return NoContent();
    }

    // ── Destinations ──────────────────────────────────────

    [HttpGet("{planId}/destinations")]
    public async Task<IActionResult> GetDestinations(int planId)
    {
        var result = await _service.GetDestinationsAsync(planId, GetUserId());
        return Ok(result);
    }

    [HttpPost("{planId}/destinations")]
    public async Task<IActionResult> CreateDestination(int planId, [FromBody] CreateDestinationDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        if (dto.DepartureDate <= dto.ArrivalDate)
            return BadRequest(new { message = "Datum odlaska mora biti nakon dolaska" });

        var result = await _service.CreateDestinationAsync(planId, dto, GetUserId());
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpPut("{planId}/destinations/{id}")]
    public async Task<IActionResult> UpdateDestination(int planId, int id, [FromBody] CreateDestinationDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        if (dto.DepartureDate <= dto.ArrivalDate)
            return BadRequest(new { message = "Datum odlaska mora biti nakon dolaska" });

        var result = await _service.UpdateDestinationAsync(planId, id, dto, GetUserId());
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpDelete("{planId}/destinations/{id}")]
    public async Task<IActionResult> DeleteDestination(int planId, int id)
    {
        var deleted = await _service.DeleteDestinationAsync(planId, id, GetUserId());
        if (!deleted) return NotFound();
        return NoContent();
    }

    // ── Activities ────────────────────────────────────────

    [HttpGet("{planId}/activities")]
    public async Task<IActionResult> GetActivities(int planId)
    {
        var result = await _service.GetActivitiesAsync(planId, GetUserId());
        return Ok(result);
    }

    [HttpPost("{planId}/activities")]
    public async Task<IActionResult> CreateActivity(int planId, [FromBody] CreateActivityDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var result = await _service.CreateActivityAsync(planId, dto, GetUserId());
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpPut("{planId}/activities/{id}")]
    public async Task<IActionResult> UpdateActivity(int planId, int id, [FromBody] CreateActivityDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var result = await _service.UpdateActivityAsync(planId, id, dto, GetUserId());
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpDelete("{planId}/activities/{id}")]
    public async Task<IActionResult> DeleteActivity(int planId, int id)
    {
        var deleted = await _service.DeleteActivityAsync(planId, id, GetUserId());
        if (!deleted) return NotFound();
        return NoContent();
    }

    // ── Checklist ─────────────────────────────────────────

    [HttpGet("{planId}/checklist")]
    public async Task<IActionResult> GetChecklist(int planId)
    {
        var result = await _service.GetChecklistAsync(planId, GetUserId());
        return Ok(result);
    }

    [HttpPost("{planId}/checklist")]
    public async Task<IActionResult> CreateChecklistItem(int planId, [FromBody] CreateChecklistItemDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);
        var result = await _service.CreateChecklistItemAsync(planId, dto, GetUserId());
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpPut("{planId}/checklist/{id}")]
    public async Task<IActionResult> UpdateChecklistItem(int planId, int id, [FromBody] CreateChecklistItemDto dto)
    {
        var result = await _service.UpdateChecklistItemAsync(planId, id, dto, GetUserId());
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpDelete("{planId}/checklist/{id}")]
    public async Task<IActionResult> DeleteChecklistItem(int planId, int id)
    {
        var deleted = await _service.DeleteChecklistItemAsync(planId, id, GetUserId());
        if (!deleted) return NotFound();
        return NoContent();
    }

    // ── Share ─────────────────────────────────────────────

    [HttpPost("{planId}/share")]
    public async Task<IActionResult> Share(int planId, [FromBody] CreateShareDto dto)
    {
        var result = await _service.GenerateShareLinkAsync(planId, dto.AccessType, GetUserId());
        if (result == null) return NotFound();
        return Ok(result);
    }

    [HttpGet("/api/shared-plans/{token}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetSharedPlan(string token)
    {
        var result = await _service.GetSharedPlanAsync(token);
        if (result == null) return NotFound(new { message = "Nevažeći ili istekao link" });
        return Ok(result);
    }

    [HttpPut("/api/shared-plans/{token}/activities/{id}")]
    [Authorize]
    public async Task<IActionResult> UpdateSharedActivity(string token, int id, [FromBody] SharedActivityUpdateDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        var result = await _service.UpdateActivitySharedAsync(token, id, dto);
        if (result == null) return NotFound(new { message = "Nevažeći link, istekao link ili nedozvoljena operacija" });
        return Ok(result);
    }
}