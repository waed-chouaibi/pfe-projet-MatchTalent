import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import useRecentlyViewed from '../hooks/useRecentlyViewed';

const TrackJobView = ({ job }) => {
  const { addToRecentlyViewed } = useRecentlyViewed();
  const { id } = useParams();

  useEffect(() => {
    if (job && job.id) {
      // Track the job view
      addToRecentlyViewed({
        id: job.id,
        title: job.title,
        company: job.company?.name || job.company,
        location: job.location,
        type: job.type,
        salary: job.salary,
        logo: job.company?.logo || job.company?.name?.charAt(0)
      });
    }
  }, [job, addToRecentlyViewed]);

  return null; // This component doesn't render anything
};

export default TrackJobView;