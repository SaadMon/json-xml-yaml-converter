
//conversion logic


import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.dataformat.xml.XmlMapper;
import com.fasterxml.jackson.dataformat.yaml.YAMLMapper;

public class ConversionService {

    private final ObjectMapper jsonMapper = new ObjectMapper()
            .enable(SerializationFeature.INDENT_OUTPUT);
    private final XmlMapper xmlMapper = (XmlMapper) new XmlMapper()
            .enable(SerializationFeature.INDENT_OUTPUT);
    private final YAMLMapper yamlMapper = (YAMLMapper) new YAMLMapper()
            .enable(SerializationFeature.INDENT_OUTPUT);

    public String convert(String sourceFormat, String targetFormat, String content) throws Exception {
        if (sourceFormat == null || targetFormat == null) {
            throw new IllegalArgumentException("Source and target formats are required.");
        }
        if (content == null || content.isEmpty()) {
            throw new IllegalArgumentException("Input content cannot be empty.");
        }

        String src = sourceFormat.trim().toLowerCase();
        String tgt = targetFormat.trim().toLowerCase();

        // 1. Parse source string into a common JsonNode tree
        JsonNode tree;
        switch (src) {
            case "json":
                tree = jsonMapper.readTree(content);
                break;
            case "xml":
                tree = xmlMapper.readTree(content);
                break;
            case "yaml":
                tree = yamlMapper.readTree(content);
                break;
            default:
                throw new IllegalArgumentException("Unsupported source format: " + src);
        }

        switch (tgt) {
            case "json":
                return jsonMapper.writeValueAsString(tree);
            case "xml":
                return xmlMapper.writer().withRootName("root").writeValueAsString(tree);
            case "yaml":
                return yamlMapper.writeValueAsString(tree);
            default:
                throw new IllegalArgumentException("Unsupported target format: " + tgt);
        }
    }
}