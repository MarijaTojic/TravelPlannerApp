using Microsoft.EntityFrameworkCore;
using TravelPlanService.Models;

namespace TravelPlanService.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<TravelPlan> TravelPlans => Set<TravelPlan>();
    public DbSet<Destination> Destinations => Set<Destination>();
    public DbSet<Activity> Activities => Set<Activity>();
    public DbSet<ChecklistItem> ChecklistItems => Set<ChecklistItem>();
    public DbSet<ShareToken> ShareTokens => Set<ShareToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // TravelPlan
        modelBuilder.Entity<TravelPlan>(e =>
        {
            e.HasKey(t => t.Id);
            e.Property(t => t.Budget).HasColumnType("decimal(18,2)");
            e.Property(t => t.Status).HasDefaultValue("planning");
        });

        // Destination — cascade delete
        modelBuilder.Entity<Destination>(e =>
        {
            e.HasKey(d => d.Id);
            e.HasOne(d => d.TravelPlan)
             .WithMany(t => t.Destinations)
             .HasForeignKey(d => d.TravelPlanId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // Activity — cascade delete
        modelBuilder.Entity<Activity>(e =>
        {
            e.HasKey(a => a.Id);
            e.Property(a => a.EstimatedCost).HasColumnType("decimal(18,2)");
            e.HasOne(a => a.TravelPlan)
             .WithMany(t => t.Activities)
             .HasForeignKey(a => a.TravelPlanId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ChecklistItem — cascade delete
        modelBuilder.Entity<ChecklistItem>(e =>
        {
            e.HasKey(c => c.Id);
            e.HasOne(c => c.TravelPlan)
             .WithMany(t => t.ChecklistItems)
             .HasForeignKey(c => c.TravelPlanId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        // ShareToken — cascade delete
        modelBuilder.Entity<ShareToken>(e =>
        {
            e.HasKey(s => s.Id);
            e.HasIndex(s => s.Token).IsUnique();
            e.HasOne(s => s.TravelPlan)
             .WithMany(t => t.ShareTokens)
             .HasForeignKey(s => s.TravelPlanId)
             .OnDelete(DeleteBehavior.Cascade);
        });
    }
}