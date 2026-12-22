
// rest endpoint : post & /api/converter


import jakarta.ws.rs.Consumes;
import jakarta.ws.rs.POST;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

@Path("/convertor")
public class ConvertResource {

    private final ConversionService service = new ConversionService();

    @POST
    @Path("/convert")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Response convert(ConvertRequest request) {
        if (request == null || request.getContent() == null || request.getContent().trim().isEmpty())  {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new ErrorResponse("Request body or content is empty."))
                    .build();
        }

        try {
            String result = service.convert(
                    request.getSourceFormat(),
                    request.getTargetFormat(),
                    request.getContent()
            );
            return Response.ok(new ConvertResponse(result)).build();
        } catch (IllegalArgumentException e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new ErrorResponse(e.getMessage()))
                    .build();
        } catch (Exception e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity(new ErrorResponse("Conversion error: " + e.getMessage()))
                    .build();
        }
    }
}