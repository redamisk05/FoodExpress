using FoodExpress.Models;
using Google.Apis.Auth.OAuth2;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;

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

    // Save an order in Firebase
    public async Task SaveOrderAsync(Order order)
    {
        string token = await _credential.UnderlyingCredential
            .GetAccessTokenForRequestAsync();

        string url =
            $"{_databaseUrl}/orders/{order.OrderId}.json";

        using var request = new HttpRequestMessage(
            HttpMethod.Put, url);

        request.Headers.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        request.Content = JsonContent.Create(order);

        var response = await _client.SendAsync(request);

        response.EnsureSuccessStatusCode();
    }

    // Retrieve an order from Firebase
    public async Task<Order?> GetOrderAsync(string orderId)
    {
        string token = await _credential.UnderlyingCredential
            .GetAccessTokenForRequestAsync();

        string url =
            $"{_databaseUrl}/orders/{orderId}.json";

        using var request = new HttpRequestMessage(
            HttpMethod.Get, url);

        request.Headers.Authorization =
            new AuthenticationHeaderValue("Bearer", token);

        var response = await _client.SendAsync(request);

        response.EnsureSuccessStatusCode();

        return await response.Content.ReadFromJsonAsync<Order>();
    }
}