import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchChatHistory, postMessage, receiveMessage } from '../../redux/slices/chatSlice';
import { getSocket } from '../../services/socket';
import { FiSend, FiPaperclip, FiImage, FiFileText } from 'react-icons/fi';
import LoadingSpinner from '../common/LoadingSpinner';

const ChatWindow = () => {
  const dispatch = useDispatch();
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const { user } = useSelector((state) => state.auth);
  const { activeChatPartner, messages, typingStatus, loading } = useSelector((state) => state.chat);

  const [text, setText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState('');
  const [typingTimeout, setTypingTimeout] = useState(null);

  const socket = getSocket();

  // Load chat history when active chat partner changes
  useEffect(() => {
    if (activeChatPartner) {
      dispatch(fetchChatHistory(activeChatPartner._id));

      // Emit message seen event to server
      if (socket) {
        socket.emit('message_seen', {
          chatWith: activeChatPartner._id,
          seenBy: user._id
        });
      }
    }
  }, [activeChatPartner, dispatch, socket, user._id]);

  // Scroll to bottom whenever messages list changes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Emit typing indicators to socket
  const handleInputChange = (e) => {
    setText(e.target.value);

    if (socket && activeChatPartner) {
      socket.emit('typing', {
        senderId: user._id,
        receiverId: activeChatPartner._id,
        isTyping: true
      });

      // Debounce typing status resets
      if (typingTimeout) clearTimeout(typingTimeout);
      
      const timeout = setTimeout(() => {
        socket.emit('typing', {
          senderId: user._id,
          receiverId: activeChatPartner._id,
          isTyping: false
        });
      }, 2000);

      setTypingTimeout(timeout);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFilePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearFileSelection = () => {
    setSelectedFile(null);
    setFilePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!text.trim() && !selectedFile) return;

    const payload = {
      receiverId: activeChatPartner._id,
      content: text,
      imageFile: selectedFile
    };

    dispatch(postMessage(payload));
    setText('');
    clearFileSelection();

    // Reset typing status on send
    if (socket && activeChatPartner) {
      socket.emit('typing', {
        senderId: user._id,
        receiverId: activeChatPartner._id,
        isTyping: false
      });
    }
  };

  if (!activeChatPartner) {
    return (
      <div className="h-full flex items-center justify-center text-center p-8 bg-slate-50/50 dark:bg-dark-900/30 rounded-3xl border border-slate-100 dark:border-dark-850">
        <div className="space-y-3">
          <FiMessageSquare className="w-12 h-12 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-700 dark:text-slate-350">Select a Conversation</h4>
          <p className="text-sm text-slate-450 max-w-xs leading-relaxed">
            Choose a contact from the inbox list on the left to start exchanging messages.
          </p>
        </div>
      </div>
    );
  }

  const isPartnerTyping = typingStatus[activeChatPartner._id];

  return (
    <div className="h-full border border-slate-100 dark:border-dark-850 bg-white dark:bg-dark-900 rounded-3xl flex flex-col justify-between overflow-hidden shadow-sm transition-colors">
      
      {/* Header Partner Info */}
      <div className="p-4 border-b border-slate-50 dark:border-dark-850 flex items-center justify-between bg-slate-50/20">
        <div className="flex items-center space-x-3">
          <img
            src={activeChatPartner.profilePicture || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + activeChatPartner.username}
            alt={activeChatPartner.name}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">{activeChatPartner.name}</h4>
            <p className="text-[10px] text-slate-400 mt-0.5">@{activeChatPartner.username}</p>
          </div>
        </div>
      </div>

      {/* Message History list */}
      <div className="flex-1 p-6 overflow-y-auto space-y-4 max-h-[400px]">
        {loading ? (
          <LoadingSpinner />
        ) : (
          messages.map((msg) => {
            const isMe = msg.sender._id === user._id || msg.sender === user._id;
            return (
              <div 
                key={msg._id} 
                className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[70%] rounded-2xl p-4 shadow-sm space-y-2 ${isMe ? 'bg-brand-650 text-white rounded-br-none' : 'bg-slate-100 dark:bg-dark-800 text-slate-800 dark:text-slate-200 rounded-bl-none'}`}>
                  
                  {msg.imageUrl && (
                    <img 
                      src={msg.imageUrl} 
                      alt="uploaded attachment" 
                      className="max-h-48 object-cover rounded-lg w-full cursor-pointer hover:opacity-90"
                    />
                  )}
                  {msg.content && <p className="text-xs leading-relaxed break-words">{msg.content}</p>}
                  <p className={`text-[9px] text-right block ${isMe ? 'text-brand-100' : 'text-slate-400'}`}>
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing indicator & Preview Images before sending */}
      <div className="px-6 space-y-2">
        {isPartnerTyping && (
          <p className="text-[10px] text-slate-400 italic font-medium flex items-center gap-1 animate-pulse">
            <span className="w-1 h-1 rounded-full bg-slate-400 animate-bounce" />
            {activeChatPartner.name} is typing...
          </p>
        )}

        {filePreview && (
          <div className="relative inline-block mt-2">
            <img 
              src={filePreview} 
              alt="upload preview" 
              className="w-16 h-16 object-cover rounded-xl border border-slate-200"
            />
            <button 
              onClick={clearFileSelection}
              className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center"
            >
              x
            </button>
          </div>
        )}
      </div>

      {/* Input panel form */}
      <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-50 dark:border-dark-850 flex items-center gap-3">
        {/* Attachment paperclip */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="p-3 bg-slate-50 dark:bg-dark-950 text-slate-400 hover:text-brand-600 rounded-xl hover:scale-105 transition-all"
        >
          <FiPaperclip className="w-4 h-4" />
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
        </button>

        <input
          type="text"
          placeholder="Write a message..."
          value={text}
          onChange={handleInputChange}
          className="flex-grow px-4 py-3 rounded-xl border bg-slate-50 dark:bg-dark-950 border-slate-200 dark:border-dark-800 text-slate-850 dark:text-slate-200 focus:outline-none focus:border-brand-500 text-xs"
        />

        <button
          type="submit"
          className="p-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-md shadow-brand-500/20 hover:scale-105 transition-all"
        >
          <FiSend className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};

export default ChatWindow;
export { ChatWindow };
