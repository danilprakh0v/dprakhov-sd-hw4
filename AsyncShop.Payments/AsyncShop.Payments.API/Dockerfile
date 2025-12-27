# Build stage
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

COPY ["AsyncShop.Payments/AsyncShop.Payments.API/AsyncShop.Payments.API.csproj", "AsyncShop.Payments/AsyncShop.Payments.API/"]
COPY ["AsyncShop.Payments/AsyncShop.Payments.Infrastructure/AsyncShop.Payments.Infrastructure.csproj", "AsyncShop.Payments/AsyncShop.Payments.Infrastructure/"]
COPY ["AsyncShop.Shared/AsyncShop.Shared.csproj", "AsyncShop.Shared/"]
COPY ["AsyncShop.Core/AsyncShop.Core.csproj", "AsyncShop.Core/"]

RUN dotnet restore "AsyncShop.Payments/AsyncShop.Payments.API/AsyncShop.Payments.API.csproj"

COPY . .
WORKDIR "/src/AsyncShop.Payments/AsyncShop.Payments.API"
RUN dotnet build -c Release -o /app/build

FROM build AS publish
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=publish /app/publish .
ENV ASPNETCORE_ENVIRONMENT=Docker
ENTRYPOINT ["dotnet", "AsyncShop.Payments.API.dll"]
