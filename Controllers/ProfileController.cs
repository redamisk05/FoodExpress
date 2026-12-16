using Microsoft.AspNetCore.Mvc;

namespace FoodExpress.Controllers;

public class ProfileController : Controller
{
    public IActionResult Index()
    {
        return View();
    }
}