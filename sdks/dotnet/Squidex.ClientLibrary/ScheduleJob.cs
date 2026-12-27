// ==========================================================================
//  Squidex Headless CMS
// ==========================================================================
//  Copyright (c) Squidex UG (haftungsbeschraenkt)
//  All rights reserved. Licensed under the MIT license.
// ==========================================================================

namespace Squidex.ClientLibrary;

/// <summary>
/// Represents a scheduled status change of a content item.
/// </summary>
public sealed class ScheduleJob
{
    /// <summary>
    /// The ID of the schedule job.
    /// </summary>
    public string Id { get; set; }

    /// <summary>
    /// The new status.
    /// </summary>
    public string Status { get; set; }

    /// <summary>
    /// The target date and time when the status is changed.
    /// </summary>
    public DateTimeOffset DueTime { get; set; }

    /// <summary>
    /// The color of the scheduled status.
    /// </summary>
    public string? Color { get; set; }

    /// <summary>
    /// The user who has scheduled the status change.
    /// </summary>
    public string? ScheduledBy { get; set; }
}
