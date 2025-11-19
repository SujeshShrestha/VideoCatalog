using Microsoft.AspNetCore.Mvc;
using VideoCatalog.Services;

namespace VideoCatalog.Controllers
{
    [ApiController]
    [Route("api")]
    public class VideoController : ControllerBase
    {
        private readonly ILogger<VideoController> _logger;
        private readonly IWebHostEnvironment _env;
        private readonly IVideoUploadService _videoUploadService;

        public VideoController(ILogger<VideoController> logger, IWebHostEnvironment env, IVideoUploadService videoUploadService)
        {
            _logger = logger;
            _env = env;
            _videoUploadService = videoUploadService;
        }

        [HttpPost("upload")]
        //[RequestSizeLimit(200 * 1024 * 1024)]
        //[RequestFormLimits(MultipartBodyLengthLimit = 200 * 1024 * 1024, ValueLengthLimit = int.MaxValue, KeyLengthLimit = int.MaxValue)]
        public async Task<IActionResult> UploadVideos()
        {
            try
            {
                var files = HttpContext.Request.Form.Files;
                var (uploadedFiles, errors) = await _videoUploadService.UploadAsync(files);

                if (errors.Count > 0)
                {
                    return StatusCode(StatusCodes.Status413PayloadTooLarge, new { errors, uploadedFiles });
                }

                return Ok(new { message = "Files uploaded successfully", uploadedFiles });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in upload endpoint");
                return StatusCode(500, new { error = "Internal server error", details = ex.Message });
            }
        }

        [HttpGet("videos")]
        public IActionResult GetVideos()
        {
            var uploadPath = Path.Combine(_env.WebRootPath, "media");

            if (!Directory.Exists(uploadPath))
            {
                return Ok(new List<object>());
            }

            var videos = Directory.GetFiles(uploadPath, "*.mp4")
                .Select(filePath => new
                {
                    fileName = Path.GetFileName(filePath),
                    fileSize = new FileInfo(filePath).Length,
                    fileSizeFormatted = FormatFileSize(new FileInfo(filePath).Length)
                })
                .ToList();

            return Ok(videos);
        }

        private static string FormatFileSize(long bytes)
        {
            string[] sizes = { "B", "KB", "MB", "GB" };
            int order = 0;
            double size = bytes;

            while (size >= 1024 && order < sizes.Length - 1)
            {
                order++;
                size /= 1024;
            }

            return $"{size:0.##} {sizes[order]}";
        }
    }
}
