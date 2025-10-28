import React, { useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import useSound from 'use-sound';
import config from '../../../config';
import LatestMessagesContext from '../../../contexts/LatestMessages/LatestMessages';
import TypingMessage from './TypingMessage';
import Header from './Header';
import Footer from './Footer';
import Message from './Message';
import '../styles/_messages.scss';

const socket = io(
  config.BOT_SERVER_ENDPOINT,
  { transports: ['websocket', 'polling', 'flashsocket'] }
);

const ME = 'me';

function Messages() { 
  const [playSend] = useSound(config.SEND_AUDIO_URL);
  const [playReceive] = useSound(config.RECEIVE_AUDIO_URL);
  const { setLatestMessage } = useContext(LatestMessagesContext);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [botTyping, setBotTyping] = useState(false);

  useEffect(() => {
    socket.on('receiveMessage', (newMessage) => {
      setBotTyping(false);
      setMessages((prevMessages) => [...prevMessages, newMessage]);
      setLatestMessage(newMessage);
      playReceive();
    });

    socket.on('botTyping', () => {
      setBotTyping(true);
    });

    return () => {
      socket.off('receiveMessage');
      socket.off('botTyping');
    };
  }, [playReceive, setLatestMessage]);

  const sendMessage = () => {
    const trimmed = message.trim();
    if (!trimmed) return;

    const newMessage = { id: Date.now(), from: ME, text: trimmed };

    setMessages([...messages, newMessage]);
    setLatestMessage(trimmed);
    playSend();

    socket.emit('sendMessage', trimmed);

    setMessage(""); // Directly clear the message state
  };

  const onChangeMessage = (e) => {
    if (!e || !e.target) {
      return;
    }
    setMessage(e.target.value);
  };

  return (
    <div className="messages">
      <Header />
      <div className="messages__list" id="message-list">
        {messages.map((msg, index) => (
          <Message 
            key={index} 
            message={msg}
            nextMessage={messages[index + 1]}
            botTyping={botTyping}
          />
        ))}
        <TypingMessage />
      </div>
      <Footer message={message} sendMessage={sendMessage} onChangeMessage={onChangeMessage} />
    </div>
  );
}

export default Messages;
