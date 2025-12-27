# Build stage
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

COPY ["AsyncShop.Orders/AsyncShop.Orders.API/AsyncShop.Orders.API.csproj", "AsyncShop.Orders/AsyncShop.Orders.API/"]
COPY ["AsyncShop.Orders/AsyncShop.Orders.Infrastructure/AsyncShop.Orders.Infrastructure.csproj", "AsyncShop.Orders/AsyncShop.Orders.Infrastructure/"]
COPY ["AsyncShop.Shared/AsyncShop.Shared.csproj", "AsyncShop.Shared/"]
COPY ["AsyncShop.Core/AsyncShop.Core.csproj", "AsyncShop.Core/"]

RUN dotnet restore "AsyncShop.Orders/AsyncShop.Orders.API/AsyncShop.Orders.API.csproj"

COPY . .
WORKDIR "/src/AsyncShop.Orders/AsyncShop.Orders.API"
RUN dotnet build -c Release -o /app/build

FROM build AS publish
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=publish /app/publish .
ENV ASPNETCORE_ENVIRONMENT=Docker
ENTRYPOINT ["dotnet", "AsyncShop.Orders.API.dll"]
