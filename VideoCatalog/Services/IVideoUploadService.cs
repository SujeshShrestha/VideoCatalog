namespace VideoCatalog.Services
{
    public interface IVideoUploadService
    {
         Task<(List<string> uploadedFiles, List<string> errors)> UploadAsync(IFormFileCollection files);
    }
}
