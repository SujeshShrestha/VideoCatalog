using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;


namespace VideoCatalog.Controllers
{
    public class HomeController : Controller
    {
        private readonly ILogger<HomeController> _logger;
        private readonly IWebHostEnvironment _env;
        private const long MaxFileSize = 200 * 1024 * 1024; // 200MB

        public HomeController(ILogger<HomeController> logger, IWebHostEnvironment env)
        {
            _logger = logger;
            _env = env;
        }

        public IActionResult Index()
        {
            return View();
        }

       

        
    }
}
