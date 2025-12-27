# Build stage
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

COPY ["AsyncShop.ApiGateway/AsyncShop.ApiGateway.csproj", "AsyncShop.ApiGateway/"]
RUN dotnet restore "AsyncShop.ApiGateway/AsyncShop.ApiGateway.csproj"

COPY . .
WORKDIR "/src/AsyncShop.ApiGateway"
RUN dotnet build -c Release -o /app/build

FROM build AS publish
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app
EXPOSE 8080
COPY --from=publish /app/publish .
COPY AsyncShop.ApiGateway/ocelot.Docker.json /app/ocelot.json
ENTRYPOINT ["dotnet", "AsyncShop.ApiGateway.dll"]
