import React from "react";
import { Alert, CircularProgress } from "@mui/material";
import Slider from "react-slick";
import { getDeals, type Deal as DealModel } from "../../../../api/admin";
import DealCard from "./DealCard";

const settings = {
  infinite: true,
  slidesToShow: 5,
  slidesToScroll: 1,
  autoplay: true,
  autoplaySpeed: 3500,
  speed: 500,
  pauseOnHover: true,
  arrows: false,
  dots: false,
  responsive: [
    { breakpoint: 1280, settings: { slidesToShow: 4 } },
    { breakpoint: 960, settings: { slidesToShow: 3 } },
    { breakpoint: 640, settings: { slidesToShow: 1 } },
  ],
};

const Deal = () => {
  const [deals, setDeals] = React.useState<DealModel[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const controller = new AbortController();
    getDeals(controller.signal)
      .then(setDeals)
      .catch((requestError: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load deals."
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  if (loading) {
    return <div className="flex justify-center py-8" role="status"><CircularProgress size={24} /></div>;
  }
  if (error) return <Alert severity="error">{error}</Alert>;
  if (deals.length === 0) {
    return <p className="py-8 text-center text-gray-500">No deals are available right now.</p>;
  }

  return (
    <div className="py-5 lg:px-20">
      {deals.length === 1 ? (
        <div className="flex justify-center"><DealCard deal={deals[0]} /></div>
      ) : (
        <Slider {...settings}>
          {deals.map((deal) => (
            <div key={deal.id} className="px-2">
              <DealCard deal={deal} />
            </div>
          ))}
        </Slider>
      )}
    </div>
  );
};

export default Deal;
