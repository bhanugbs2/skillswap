import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { 
  fetchNotifications, markNotificationRead, 
  markAllNotificationsRead, deleteNotification 
} from '../redux/slices/notificationSlice';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { FiBell, FiTrash2, FiCheck, FiMail, FiBookmark, FiCalendar, FiShield } from 'react-icons/fi';
import toast from 'react-hot-toast';

const Notifications = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { notifications, loading } = useSelector((state) => state.notification);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const handleMarkRead = (id) => {
    dispatch(markNotificationRead(id));
  };

  const handleMarkAllRead = () => {
    dispatch(markAllNotificationsRead())
      .unwrap()
      .then(() => toast.success('All notifications marked as read'));
  };

  const handleDelete = (id) => {
    dispatch(deleteNotification(id))
      .unwrap()
      .then(() => toast.success('Notification removed'));
  };

  const handleLinkClick = (notification) => {
    // Mark as read first
    if (!notification.isRead) {
      dispatch(markNotificationRead(notification._id));
    }
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'booking': return FiCalendar;
      case 'message': return FiMail;
      case 'review': return FiBell;
      case 'system': return FiShield;
      default: return FiBell;
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Notification Feed</h2>
          <p className="text-sm text-slate-400 mt-1">Inbox updates and scheduled meeting triggers.</p>
        </div>
        {notifications.length > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="px-4 py-2 border border-slate-200 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-800 text-slate-700 dark:text-slate-350 text-xs font-semibold rounded-xl transition-colors"
          >
            Mark All Read
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner size="lg" />
      ) : (
        <div className="space-y-4">
          {notifications.length > 0 ? (
            notifications.map((n) => {
              const Icon = getIcon(n.type);
              return (
                <div 
                  key={n._id}
                  className={`p-5 rounded-3xl border border-slate-100 dark:border-dark-800 shadow-sm flex items-start justify-between gap-4 transition-colors ${n.isRead ? 'bg-white dark:bg-dark-900' : 'bg-brand-50/20 dark:bg-brand-950/10 border-l-4 border-brand-650'}`}
                >
                  <div className="flex items-start space-x-4 min-w-0">
                    <div className={`p-2.5 rounded-xl mt-1 shrink-0 ${n.isRead ? 'bg-slate-100 dark:bg-dark-800 text-slate-500' : 'bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-400'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    
                    <div className="min-w-0 cursor-pointer" onClick={() => handleLinkClick(n)}>
                      <h4 className="font-bold text-sm text-slate-850 dark:text-slate-200 leading-tight">{n.title}</h4>
                      <p className="text-xs text-slate-450 mt-1 leading-relaxed">{n.message}</p>
                      <p className="text-[10px] text-slate-400 mt-2">{new Date(n.createdAt).toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0">
                    {!n.isRead && (
                      <button
                        onClick={() => handleMarkRead(n._id)}
                        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-800 text-green-600 dark:text-green-400"
                        title="Mark as Read"
                      >
                        <FiCheck className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(n._id)}
                      className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-red-550 dark:text-red-400"
                      title="Remove Notification"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              );
            })
          ) : (
            <div className="text-center py-20 border border-dashed border-slate-200 dark:border-dark-800 rounded-3xl bg-white dark:bg-dark-900">
              <FiBell className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h4 className="font-bold text-slate-700 dark:text-slate-350">All caught up!</h4>
              <p className="text-sm text-slate-450 mt-1">No alerts or inbox messages found.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Notifications;
export { Notifications };
