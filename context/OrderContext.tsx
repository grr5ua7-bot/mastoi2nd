import React, { createContext, useContext, useState } from 'react';

interface Player {
  id: string;
  playerName: string;
  jerseyNo: string;
  size: string;
  age: string;
  bazoType: string;
  shirtType: string;
}

interface OrderContextType {
  pendingTeamName: string;
  pendingPlayers: Player[];
  setPendingOrder: (teamName: string, players: Player[]) => void;
  clearPendingOrder: () => void;
}

const OrderContext = createContext<OrderContextType>({
  pendingTeamName: '',
  pendingPlayers: [],
  setPendingOrder: () => {},
  clearPendingOrder: () => {},
});

export const useOrder = () => useContext(OrderContext);

export const OrderProvider = ({ children }: { children: React.ReactNode }) => {
  const [pendingTeamName, setPendingTeamName] = useState('');
  const [pendingPlayers, setPendingPlayers] = useState<Player[]>([]);

  const setPendingOrder = (teamName: string, players: Player[]) => {
    console.log('[OrderContext] Setting order:', teamName, 'Players:', players.length);
    setPendingTeamName(teamName);
    setPendingPlayers(players);
  };

  const clearPendingOrder = () => {
    console.log('[OrderContext] Clearing order');
    setPendingTeamName('');
    setPendingPlayers([]);
  };

  return (
    <OrderContext.Provider value={{ pendingTeamName, pendingPlayers, setPendingOrder, clearPendingOrder }}>
      {children}
    </OrderContext.Provider>
  );
};