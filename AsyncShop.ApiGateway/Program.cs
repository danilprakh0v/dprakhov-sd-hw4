/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: Program.cs
 * Расположение: AsyncShop.ApiGateway
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using Ocelot.DependencyInjection;
using Ocelot.Middleware;

var builder = WebApplication.CreateBuilder(args);

builder.Configuration.AddJsonFile("ocelot.json", optional: false, reloadOnChange: true);

builder.Services.AddOcelot();

var app = builder.Build();

// Transparent proxy for SignalR and APIs
// Standard CORS is NOT needed when Nginx proxies to Gateway on the same origin.
// In fact, it often causes "ReasonPhrase" exceptions in Ocelot.

app.UseWebSockets();

// Serve the landing page (wwwroot/index.html)
app.UseDefaultFiles();
app.UseStaticFiles();

await app.UseOcelot();

app.Run();
