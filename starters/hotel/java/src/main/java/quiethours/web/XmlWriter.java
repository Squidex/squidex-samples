package quiethours.web;

import java.io.StringWriter;
import java.util.Map;
import java.util.function.Consumer;
import javax.xml.stream.XMLOutputFactory;
import javax.xml.stream.XMLStreamException;
import javax.xml.stream.XMLStreamWriter;

/** Writes XML for the feed and the sitemap with escaped texts. */
final class XmlWriter {
    private final XMLStreamWriter writer;

    private XmlWriter(XMLStreamWriter writer) {
        this.writer = writer;
    }

    static String write(Consumer<XmlWriter> content) {
        StringWriter result = new StringWriter();

        try {
            XMLStreamWriter writer = XMLOutputFactory.newFactory().createXMLStreamWriter(result);

            writer.writeStartDocument("UTF-8", "1.0");
            content.accept(new XmlWriter(writer));
            writer.writeEndDocument();
            writer.close();
        } catch (XMLStreamException ex) {
            throw new IllegalStateException(ex);
        }

        return result.toString();
    }

    void element(String name, Runnable content) {
        element(name, Map.of(), content);
    }

    void element(String name, Map<String, String> attributes, Runnable content) {
        try {
            writer.writeStartElement(name);

            for (var attribute : attributes.entrySet()) {
                writer.writeAttribute(attribute.getKey(), attribute.getValue());
            }

            content.run();
            writer.writeEndElement();
        } catch (XMLStreamException ex) {
            throw new IllegalStateException(ex);
        }
    }

    void text(String name, String value) {
        element(name, () -> {
            try {
                writer.writeCharacters(value == null ? "" : value);
            } catch (XMLStreamException ex) {
                throw new IllegalStateException(ex);
            }
        });
    }
}
