package quiethours.content;

import java.util.List;
import java.util.Objects;

/** A destination with everything below it. */
public record DestinationNode(Destination destination, List<DestinationNode> children) {
    public static List<DestinationNode> createTree(List<Destination> destinations) {
        return createTree(destinations, null);
    }

    private static List<DestinationNode> createTree(List<Destination> destinations, String parentId) {
        return destinations.stream()
                .filter(x -> Objects.equals(x.parentId(), parentId))
                .map(x -> new DestinationNode(x, createTree(destinations, x.id())))
                .toList();
    }
}
