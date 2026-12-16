// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

using System.ComponentModel.DataAnnotations;
using Squidex.ClientLibrary;

namespace Squidex.CLI.Commands.Implementation.Sync.App;

public sealed class AppModel
{
    public string? Label { get; set; }

    public string? Description { get; set; }

    [Required]
    public Dictionary<string, AppClientModel> Clients { get; set; }

    [Required]
    public Dictionary<string, AppRoleModel> Roles { get; set; }

    [Required]
    public Dictionary<string, UpdateLanguageDto> Languages { get; set; }

    [Required]
    public Dictionary<string, AppContributorModel> Contributors { get; set; }

    public Dictionary<string, UpdateAppPartitionDto>? Partitions { get; set; }

    public UpdateAppSettingsDto? Settings { get; set; }

    public AssetScriptsModel? AssetScripts { get; set; }
}
