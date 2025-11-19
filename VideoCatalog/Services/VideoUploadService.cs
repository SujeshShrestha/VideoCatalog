
namespace VideoCatalog.Services
{
    public class VideoUploadService : IVideoUploadService
    {
        private readonly IWebHostEnvironment _env;
        private readonly ILogger<VideoUploadService> _logger;
        private const long MaxFileSize = 200 * 1024 * 1024; // 200 MB
        public VideoUploadService(IWebHostEnvironment env, ILogger<VideoUploadService> logger)
        {
            _env = env;
            _logger = logger;
        }
        public async  Task<(List<string> uploadedFiles, List<string> errors)> UploadAsync(IFormFileCollection files)
        {
            var uploadedFiles = new List<string>();
            var errors = new List<string>();

            if (files == null || files.Count == 0)
            {
                errors.Add("No files uploaded");
                return (uploadedFiles, errors);
            }

            var uploadPath = Path.Combine(_env.WebRootPath, "media");
            if (!Directory.Exists(uploadPath))
            {
                Directory.CreateDirectory(uploadPath);
            }

            foreach (var file in files)
            {
                _logger.LogInformation("Processing file: {FileName}, Size: {FileSize}", file.FileName, file.Length);

                if (file.Length == 0)
                {
                    errors.Add($"{file.FileName}: Empty file");
                    continue;
                }

                if (!file.FileName.ToLower().EndsWith(".mp4"))
                {
                    errors.Add($"{file.FileName}: Only MP4 files are allowed");
                    continue;
                }

                if (file.Length > MaxFileSize)
                {
                    errors.Add($"{file.FileName}: File size exceeds 200MB limit");
                    continue;
                }

                try
                {
                    var filePath = Path.Combine(uploadPath, file.FileName);

                    using (var stream = new FileStream(filePath, FileMode.Create))
                    {
                        await file.CopyToAsync(stream);
                    }

                    uploadedFiles.Add(file.FileName);
                    _logger.LogInformation("Successfully uploaded file: {FileName}", file.FileName);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error uploading file {FileName}", file.FileName);
                    errors.Add($"{file.FileName}: Upload failed");
                }
            }

            return (uploadedFiles, errors);
        
    }
    }
}
