package profile;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
class ProfileController {
    private final Photos photos;
    private final ProfileService service;

    ProfileController(Photos photos, ProfileService service) {
        this.photos = photos;
        this.service = service;
    }

    @GetMapping("/")
    String showProfile(Model model) {
        Profile profile = service.getProfile();

        model.addAttribute(
                "title", profile.basics().firstName() + " " + profile.basics().lastName());
        model.addAttribute("photos", photos);
        model.addAttribute("basics", profile.basics());
        model.addAttribute("projects", profile.projects());
        model.addAttribute("experience", profile.experience());
        model.addAttribute("skills", profile.skills());
        model.addAttribute("education", profile.education());
        model.addAttribute("publications", profile.publications());

        return "index";
    }
}
