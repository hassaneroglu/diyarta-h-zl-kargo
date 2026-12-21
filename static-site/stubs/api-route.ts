// Statik derlemede sunucu rotası yoktur; rota ağacındaki yerini boş bir rota tutar.
import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/api/kurumsal-portal")({});
