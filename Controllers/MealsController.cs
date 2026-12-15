using Microsoft.AspNetCore.Mvc;

namespace FoodExpress.Controllers
{
    public class MealsController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }

        public IActionResult Details(string id)
        {
            return View();
        }
    }
}