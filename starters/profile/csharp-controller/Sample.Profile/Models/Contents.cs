using Squidex.ClientLibrary;

namespace Sample.Profile.Models;

public sealed class Basics : Content<BasicsData>;

public sealed class BasicsData
{
    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string Profession { get; set; } = string.Empty;

    public string? Summary { get; set; }

    public string[]? Image { get; set; }

    public string? GithubLink { get; set; }

    public string? BlogLink { get; set; }

    public string? TwitterLink { get; set; }

    public string? LinkedInLink { get; set; }

    public string? EmailAddress { get; set; }

    public string? LegalTerms { get; set; }
}

public sealed class Project : Content<ProjectData>;

public sealed class ProjectData
{
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string[]? Image { get; set; }

    public string? Label { get; set; }

    public string? Link { get; set; }

    public int Year { get; set; }
}

public sealed class Experience : Content<ExperienceData>;

public sealed class ExperienceData
{
    public string Position { get; set; } = string.Empty;

    public string Company { get; set; } = string.Empty;

    public string[]? Logo { get; set; }

    public DateTimeOffset From { get; set; }

    public DateTimeOffset? To { get; set; }
}

public sealed class Education : Content<EducationData>;

public sealed class EducationData
{
    public string Degree { get; set; } = string.Empty;

    public string School { get; set; } = string.Empty;

    public string[]? Logo { get; set; }

    public DateTimeOffset From { get; set; }

    public DateTimeOffset? To { get; set; }
}

public sealed class Skill : Content<SkillData>;

public sealed class SkillData
{
    public string Name { get; set; } = string.Empty;

    public string Experience { get; set; } = string.Empty;
}

public sealed class Publication : Content<PublicationData>;

public sealed class PublicationData
{
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public string[]? Cover { get; set; }

    public string? Link { get; set; }
}
