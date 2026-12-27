#
# Stage 1, Prebuild
#
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS builder

WORKDIR /

# Copy csproj first to speed up restore
COPY Sample.QuietHours.slnx .
COPY Sample.QuietHours/Sample.QuietHours.csproj Sample.QuietHours/

RUN dotnet restore

# Copy all other stuff
COPY . .

# Publish
RUN dotnet publish Sample.QuietHours/Sample.QuietHours.csproj -c Release -o /app/publish

#
# Stage 2, Build runtime
#
FROM mcr.microsoft.com/dotnet/aspnet:10.0

# Default app directory
WORKDIR /app

# Copy from build stage
COPY --from=builder /app/publish .

EXPOSE 8080

ENTRYPOINT ["dotnet", "Sample.QuietHours.dll"]
