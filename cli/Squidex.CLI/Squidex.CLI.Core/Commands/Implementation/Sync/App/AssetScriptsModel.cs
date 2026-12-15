// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

namespace Squidex.CLI.Commands.Implementation.Sync.App;

internal sealed class AssetScriptsModel
{
    public string? Query { get; set; }

    public string? QueryPre { get; set; }

    public string? Create { get; set; }

    public string? Update { get; set; }

    public string? Annotate { get; set; }

    public string? Move { get; set; }

    public string? Delete { get; set; }
}
