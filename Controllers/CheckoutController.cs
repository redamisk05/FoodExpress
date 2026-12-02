using Microsoft.AspNetCore.Mvc;

namespace FoodExpress.Controllers
{
    public class CheckoutController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}