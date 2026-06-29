using System.Fabric;
using Microsoft.ServiceFabric.Services.Communication.AspNetCore;
using Microsoft.ServiceFabric.Services.Communication.Runtime;
using Microsoft.ServiceFabric.Services.Runtime;
using Microsoft.ServiceFabric.Data;

namespace BudgetService;

internal sealed class BudgetService : StatefulService
{
    public BudgetService(StatefulServiceContext context)
        : base(context) { }

    protected override IEnumerable<ServiceReplicaListener> CreateServiceReplicaListeners()
    {
        return new ServiceReplicaListener[]
        {
            new ServiceReplicaListener(serviceContext =>
                new KestrelCommunicationListener(serviceContext, (url, listener) =>
                {
                    var builder = WebApplication.CreateBuilder();

                    builder.WebHost
                        .UseKestrel()
                        .UseContentRoot(Directory.GetCurrentDirectory())
                        .UseServiceFabricIntegration(listener, ServiceFabricIntegrationOptions.UseUniqueServiceUrl)
                        .UseUrls(url);

                    builder.Services.AddSingleton<IReliableStateManager>(this.StateManager);

                    var startup = new Startup(builder.Configuration);
                    startup.ConfigureServices(builder.Services);

                    var app = builder.Build();
                    startup.Configure(app, app.Environment);

                    return app;
                }))
        };
    }
}
