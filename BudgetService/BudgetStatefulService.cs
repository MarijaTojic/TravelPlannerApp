using Microsoft.ServiceFabric.Services.Communication.AspNetCore;
using Microsoft.ServiceFabric.Services.Communication.Runtime;
using Microsoft.ServiceFabric.Services.Runtime;
using Microsoft.ServiceFabric.Data;
using System.Fabric;

namespace BudgetService;

internal sealed class BudgetStatefulService : StatefulService
{
    public BudgetStatefulService(StatefulServiceContext context)
        : base(context)
    { }

    protected override IEnumerable<ServiceReplicaListener> CreateServiceReplicaListeners()
    {
        return new ServiceReplicaListener[]
        {
            new ServiceReplicaListener(serviceContext =>
                new KestrelCommunicationListener(serviceContext, (url, listener) =>
                {
                    var builder = WebApplication.CreateBuilder();

                    builder.Services.AddSingleton<StatefulServiceContext>(serviceContext);
                    builder.Services.AddSingleton<IReliableStateManager>(this.StateManager);

                    builder.WebHost.UseKestrel().UseContentRoot(Directory.GetCurrentDirectory())
                        .UseServiceFabricIntegration(listener, ServiceFabricIntegrationOptions.UseUniqueServiceUrl)
                        .UseUrls(url);

                    var startup = new Startup(builder.Configuration);
                    startup.ConfigureServices(builder.Services);

                    var app = builder.Build();
                    startup.Configure(app, app.Environment);

                    return app;
                }))
        };
    }
}
