import { useParams } from "react-router-dom";

export default function TripPage() {
  const { slug } = useParams();
  return <div className="p-8">Trip page for slug: {slug}</div>;
}
