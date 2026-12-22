using AuthServer.Data;
using AuthServer.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AuthServer.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ModController : ControllerBase
{
    private readonly AuthDbContext _db;
    private readonly IConfiguration _configuration;

    public ModController(AuthDbContext db, IConfiguration configuration)
    {
        _db = db;
        _configuration = configuration;
    }

    [HttpGet("version")]
    [AllowAnonymous]
    public async Task<IActionResult> GetVersion()
    {
        var settings = await _db.AppSettings.FindAsync(1);
        if (settings == null)
            return NotFound();

        // Приоритет: URL из админки (БД) → из appsettings (Mod:DownloadUrl) → по адресу запроса.
        string downloadUrl = settings.ModDownloadUrl;
        if (string.IsNullOrWhiteSpace(downloadUrl) ||
            downloadUrl.StartsWith("CHANGE", StringComparison.OrdinalIgnoreCase) ||
            downloadUrl.Contains("/v1.1.8/", StringComparison.OrdinalIgnoreCase) ||
            downloadUrl.Contains("/v1.2.0/", StringComparison.OrdinalIgnoreCase) ||
            downloadUrl.Contains("/v1.2.1/", StringComparison.OrdinalIgnoreCase) ||
            downloadUrl.Contains("/v1.2.2/", StringComparison.OrdinalIgnoreCase) ||
            downloadUrl.Contains("/v1.2.3/", StringComparison.OrdinalIgnoreCase) ||
            downloadUrl.Contains("/v1.2.4/", StringComparison.OrdinalIgnoreCase) ||
            downloadUrl.Contains("/v1.2.5/", StringComparison.OrdinalIgnoreCase) ||
            downloadUrl.Contains("/v1.2.6/", StringComparison.OrdinalIgnoreCase) ||
            downloadUrl.Contains("/v1.2.7/", StringComparison.OrdinalIgnoreCase))
        {
            downloadUrl = _configuration["Mod:DownloadUrl"] ?? "";
        }
        if (string.IsNullOrWhiteSpace(downloadUrl))
        {
            downloadUrl = "https://github.com/sours3s/FluxVisuals/releases/download/v1.2.8/fluxvisuals-1.2.8.jar";
        }

        // Loader URL
        string loaderUrl = settings.LoaderDownloadUrl;
        if (string.IsNullOrWhiteSpace(loaderUrl) ||
            loaderUrl.StartsWith("CHANGE", StringComparison.OrdinalIgnoreCase))
        {
            loaderUrl = _configuration["Loader:DownloadUrl"] ?? "";
        }
        if (string.IsNullOrWhiteSpace(loaderUrl))
        {
            loaderUrl = "https://github.com/sours3s/FluxVisuals/releases/download/v1.1.12/FluxVisualsLoader.exe";
        }

        // Отдельный asset для Linux: Windows-exe не подходит для автообновления на Unix.
        string loaderLinuxUrl = _configuration["Loader:LinuxDownloadUrl"] ?? "";
        if (string.IsNullOrWhiteSpace(loaderLinuxUrl))
        {
            loaderLinuxUrl = "https://github.com/sours3s/FluxVisuals/releases/download/v1.1.8/FluxVisualsLoader-Linux.tar.gz";
        }

        return Ok(new
        {
            downloadUrl,
            version = "1.2.8", // маркер версии мода: лоадер по нему определяет, что jar нужно перекачать
            fileName = "fluxvisuals-1.2.8.jar",
            loaderDownloadUrl = loaderUrl,
            loaderLinuxDownloadUrl = loaderLinuxUrl,
            loaderLinuxVersion = "1.1.12"
        });
    }

    [HttpPost("version")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateVersion([FromBody] UpdateModVersionRequest req)
    {
        var settings = await _db.AppSettings.FindAsync(1);
        if (settings == null) return NotFound();

        settings.ModDownloadUrl = req.DownloadUrl;
        await _db.SaveChangesAsync();

        return Ok(new { downloadUrl = settings.ModDownloadUrl });
    }

    [HttpPost("loader")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> UpdateLoader([FromBody] UpdateLoaderRequest req)
    {
        var settings = await _db.AppSettings.FindAsync(1);
        if (settings == null) return NotFound();

        settings.LoaderDownloadUrl = req.DownloadUrl;
        await _db.SaveChangesAsync();

        return Ok(new { downloadUrl = settings.LoaderDownloadUrl });
    }
}

public record UpdateModVersionRequest(string DownloadUrl);
public record UpdateLoaderRequest(string DownloadUrl);