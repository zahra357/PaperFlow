using Microsoft.AspNetCore.StaticFiles;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddRazorPages();

var app = builder.Build();

// PDF.js uses ES modules, binary character maps and font resources.
var types = new FileExtensionContentTypeProvider();
types.Mappings[".mjs"] = "text/javascript";
types.Mappings[".wasm"] = "application/wasm";
foreach (var extension in new[] { ".bcmap", ".pfb", ".icc" })
{
    types.Mappings[extension] = "application/octet-stream";
}

app.UseStaticFiles(new StaticFileOptions { ContentTypeProvider = types });
app.MapRazorPages();
app.Run();
