using FoodExpress.Models;
using Google.Apis.Auth.OAuth2;
using System.Net.Http.Headers;
using System.Net.Http.Json;

namespace FoodExpress.Services;

public class FirebaseOrderService
{
    private readonly HttpClient _client;
    private readonly GoogleCredential _credential;

    private readonly string _databaseUrl =
        "https://foodexpress-4abcd-default-rtdb.firebaseio.com";

    public FirebaseOrderService(
        HttpClient client,
        GoogleCredential credential)
    {
        _client = client;
        _credential = credential;
    }

    // Create an authenticated request
    private async Task<HttpRequestMessage> CreateRequest(
        HttpMethod method, string orderId)
    {
        string token = await _credential.UnderlyingCredential
            .GetAccessTokenForRequestAsync();

        string url = _databaseUrl + "/orders/" + orderId + ".json";

        var request = new HttpRequestMessage(method, url);

        request.Headers.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        return request;
    }

    // Save an order

    public async Task<bool> CreateOrderAsync(Order order)
    {
        using var request = await CreateRequest(
            HttpMethod.Put, order.OrderId);

        request.Headers.TryAddWithoutValidation(
            "if-match", "null_etag");

        request.Content = JsonContent.Create(order);

        using var response = await _client.SendAsync(request);

        if (response.StatusCode == System.Net.HttpStatusCode.PreconditionFailed)
        {
            return false;
        }

        response.EnsureSuccessStatusCode();

        return true;
    }
    public async Task SaveOrderAsync(Order order)
    {
        using var request = await CreateRequest(
            HttpMethod.Put, order.OrderId);

        request.Content = JsonContent.Create(order);

        using var response = await _client.SendAsync(request);

        response.EnsureSuccessStatusCode();
    }
    public async Task ConfirmOrderAsync(string orderId)
    {
        using var request = await CreateRequest(
            HttpMethod.Patch, orderId);

        request.Content = JsonContent.Create(new
        {
            paymentStatus = "Paid",
            status = "Confirmed"
        });

        using var response = await _client.SendAsync(request);

        response.EnsureSuccessStatusCode();
    }

    // Retrieve an order
    public async Task<Order?> GetOrderAsync(string orderId)
    {
        using var request = await CreateRequest(
            HttpMethod.Get, orderId);

        using var response = await _client.SendAsync(request);

        response.EnsureSuccessStatusCode();

        return await response.Content.ReadFromJsonAsync<Order>();
    }
    public async Task<List<Order>> GetOrdersAsync(string userId)
    {
        string token = await _credential.UnderlyingCredential
            .GetAccessTokenForRequestAsync();

        string url = _databaseUrl + "/orders.json";

        var request = new HttpRequestMessage(HttpMethod.Get, url);

        request.Headers.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        var response = await _client.SendAsync(request);

        response.EnsureSuccessStatusCode();

        var orders = await response.Content
            .ReadFromJsonAsync<Dictionary<string, Order>>();

        List<Order> result = new List<Order>();

        if (orders != null)
        {
            foreach (var order in orders.Values)
            {
                if (order.UserId == userId)
                {
                    result.Add(order);
                }
            }
        }

        return result;
    }
    public async Task<List<Order>> GetAllOrdersAsync()
    {
        string token = await _credential.UnderlyingCredential
            .GetAccessTokenForRequestAsync();

        string url = _databaseUrl + "/orders.json";

        var request = new HttpRequestMessage(HttpMethod.Get, url);

        request.Headers.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        var response = await _client.SendAsync(request);

        response.EnsureSuccessStatusCode();

        var orders = await response.Content
            .ReadFromJsonAsync<Dictionary<string, Order>>();

        List<Order> result = new List<Order>();

        if (orders != null)
        {
            foreach (var order in orders.Values)
            {
                result.Add(order);
            }
        }

        return result;
    }
    public async Task UpdateOrderStatusAsync(string orderId, string status)
    {
        using var request = await CreateRequest(HttpMethod.Patch, orderId);

        request.Content = JsonContent.Create(new
        {
            status = status
        });

        using var response = await _client.SendAsync(request);

        response.EnsureSuccessStatusCode();
    }
}