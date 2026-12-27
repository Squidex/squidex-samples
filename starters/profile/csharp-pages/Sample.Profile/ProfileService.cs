using Sample.Profile.Models;
using Squidex.ClientLibrary;

namespace Sample.Profile;

public sealed class ProfileService(ISquidexClient client)
{
    public async Task<ProfileModel> GetProfileAsync(CancellationToken ct)
    {
        var basics = GetContentsAsync<Basics, BasicsData>("basics", null, ct);
        var projects = GetContentsAsync<Project, ProjectData>("projects", "data/year/iv desc", ct);
        var experience = GetContentsAsync<Experience, ExperienceData>("experience", "data/from/iv desc", ct);
        var skills = GetContentsAsync<Skill, SkillData>("skills", "data/name/iv asc", ct);
        var education = GetContentsAsync<Education, EducationData>("education", "data/from/iv desc", ct);
        var publications = GetContentsAsync<Publication, PublicationData>("publications", null, ct);

        await Task.WhenAll(basics, projects, experience, skills, education, publications);

        return new ProfileModel(
            (await basics).FirstOrDefault() ?? new BasicsData(),
            await projects,
            await experience,
            await skills,
            await education,
            await publications
        );
    }

    private async Task<List<TData>> GetContentsAsync<TEntity, TData>(string schema, string? orderBy, CancellationToken ct)
        where TEntity : Content<TData>
        where TData : class, new()
    {
        var query = new ContentQuery { OrderBy = orderBy };

        // Flatten returns "name": "..." instead of "name": { "iv": "..." }.
        var contents = await client.Contents<TEntity, TData>(schema).GetAsync(query, QueryContext.Default.Flatten(), ct);

        return contents.Items.Select(x => x.Data).ToList();
    }
}
