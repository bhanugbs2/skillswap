import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchChatThreads, setActiveChatPartner, markChatAsRead } from '../redux/slices/chatSlice';
import ChatWindow from '../components/chat/ChatWindow';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Messages = () => {
  const dispatch = useDispatch();
  const { chats, activeChatPartner, loading } = useSelector((state) => state.chat);

  useEffect(() => {
    dispatch(fetchChatThreads());
  }, [dispatch]);

  const handleThreadClick = (partner) => {
    dispatch(setActiveChatPartner(partner));
    dispatch(markChatAsRead(partner._id));
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800 dark:text-white">Chat Messages</h2>
        <p className="text-sm text-slate-400 mt-1">Connect in real-time with tutors and student peers.</p>
      </div>

      {/* Dual Column messaging shell */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 min-h-[500px] h-[600px] max-h-[600px]">
        
        {/* Inbox threads sidebar */}
        <div className="md:col-span-1 border border-slate-100 dark:border-dark-850 bg-white dark:bg-dark-900 rounded-3xl overflow-y-auto p-4 space-y-4 shadow-sm h-full max-h-full">
          <h3 className="font-bold text-sm text-slate-800 dark:text-white uppercase tracking-wider px-2">Inbox</h3>
          
          <div className="space-y-2">
            {chats.length > 0 ? (
              chats.map((thread) => {
                const partner = thread.user;
                const lastMsg = thread.lastMessage;
                const isSelected = activeChatPartner?._id === partner._id;

                return (
                  <div
                    key={partner._id}
                    onClick={() => handleThreadClick(partner)}
                    className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-colors ${isSelected ? 'bg-brand-50 dark:bg-brand-950/20 border-l-4 border-brand-650' : 'hover:bg-slate-50 dark:hover:bg-dark-800'}`}
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <img
                        src={partner.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + partner.username}
                        alt={partner.name}
                        className="w-10 h-10 rounded-full object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-700 dark:text-slate-250 text-xs truncate">{partner.name}</h4>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">
                          {lastMsg?.imageUrl ? 'Sent an attachment' : lastMsg?.content || 'No messages yet'}
                        </p>
                      </div>
                    </div>

                    {/* Unread badge */}
                    {thread.unreadCount > 0 && (
                      <span className="bg-brand-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                        {thread.unreadCount}
                      </span>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-slate-405">
                <p className="text-xs">No active chat logs found.</p>
              </div>
            )}
          </div>
        </div>

        {/* Messaging window */}
        <div className="md:col-span-2 h-full max-h-full">
          <ChatWindow />
        </div>

      </div>
    </div>
  );
};

export default Messages;
export { Messages };
