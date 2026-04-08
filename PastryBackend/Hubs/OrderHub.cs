using Microsoft.AspNetCore.SignalR;

namespace PastryBackend.Hubs;

public class OrderHub : Hub
{
    // Customer joins a group named by their order number to receive updates
    public async Task TrackOrder(string orderNumber)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, orderNumber);
    }

    // Branch manager joins their branch group
    public async Task JoinBranch(string branchId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"branch-{branchId}");
    }
}
