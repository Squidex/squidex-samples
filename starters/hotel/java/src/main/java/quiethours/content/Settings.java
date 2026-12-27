package quiethours.content;

import java.util.List;

public record Settings(
        String name, String logo, String footer, String email, String phone, String address, List<Link> links) {

    public String phoneUrl() {
        return "tel:" + phone.replace(" ", "");
    }

    public record Link(String label, String url) {}
}
