namespace Sample.Profile.Models;

public sealed record ProfileModel(
    BasicsData Basics,
    List<ProjectData> Projects,
    List<ExperienceData> Experience,
    List<SkillData> Skills,
    List<EducationData> Education,
    List<PublicationData> Publications
);
