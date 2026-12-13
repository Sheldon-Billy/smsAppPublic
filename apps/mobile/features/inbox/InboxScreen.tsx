import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Settings, Search, X, MessageSquare } from 'lucide-react-native';
import { useAppStore, selectFilteredConversations } from '../../store';
import type { Conversation } from '@sms-app/core';

function formatInboxTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const dateKey = (value: Date) => `${value.getFullYear()}-${value.getMonth()}-${value.getDate()}`;
  if (dateKey(date) === dateKey(now)) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (dateKey(date) === dateKey(yesterday)) return 'Yesterday';
  if (now.getTime() - date.getTime() < 6 * 24 * 60 * 60 * 1000) {
    return date.toLocaleDateString([], { weekday: 'short' });
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

// ─── Avatar ───────────────────────────────────────────────────────────────────

function Avatar({ initials, color }: { initials: string; color: string }) {
  return (
    <View
      style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: color }}
      className="items-center justify-center"
    >
      <Text className="text-white text-[15px] font-semibold">
        {initials.slice(0, 2).toUpperCase()}
      </Text>
    </View>
  );
}

// ─── Conversation Item ────────────────────────────────────────────────────────

function ConversationItem({ item }: { item: Conversation }) {
  const hasUnread = item.unreadCount > 0;
  const dark = useColorScheme() === 'dark';
  const latestMessage = useAppStore(state => state.messages.reduce((latest, message) =>
    message.conversationId === item.id && (!latest || message.timestamp > latest.timestamp)
      ? message
      : latest,
  undefined as (typeof state.messages)[number] | undefined));

  const handlePress = () => {
    useAppStore.getState().setActiveConversation(item.id);
    router.push(`/conversation/${item.id}`);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 12, backgroundColor: dark ? '#121212' : '#ffffff', minHeight: 76 }}
    >
      <View style={{ flexShrink: 0 }}><Avatar initials={item.avatarInitials} color={item.avatarColor} /></View>

      <View style={{ flex: 1, minWidth: 0 }}>
        {/* Name + time */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 }}>
          <Text
            style={{ flex: 1, minWidth: 0, marginRight: 8, fontSize: 15, lineHeight: 19, fontWeight: hasUnread ? '600' : '400', color: dark ? (hasUnread ? '#ffffff' : '#e5e7eb') : (hasUnread ? '#111827' : '#1f2937') }}
            numberOfLines={1}
          >
            {item.senderName}
          </Text>
          <Text style={{ flexShrink: 0, maxWidth: 76, fontSize: 12, fontWeight: hasUnread ? '500' : '400', color: hasUnread ? '#16a34a' : (dark ? '#6b7280' : '#9ca3af'), textAlign: 'right' }} numberOfLines={1}>
            {formatInboxTimestamp(latestMessage?.timestamp ?? item.lastMessageTimestamp)}
          </Text>
        </View>

        {/* Preview + badge */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text
            style={{ flex: 1, minWidth: 0, marginRight: 8, fontSize: 13, lineHeight: 18, color: hasUnread ? (dark ? '#d1d5db' : '#374151') : (dark ? '#6b7280' : '#9ca3af') }}
            numberOfLines={1}
          >
            {latestMessage?.body.split('\n')[0].slice(0, 80) ?? item.lastMessagePreview}
          </Text>
          {hasUnread && (
            <View className="min-w-[20px] h-[20px] rounded-full bg-[#16a34a] items-center justify-center px-1.5">
              <Text className="text-white text-[11px] font-semibold">
                {item.unreadCount > 99 ? '99+' : item.unreadCount}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ─── Inbox Screen ─────────────────────────────────────────────────────────────

export function InboxScreen() {
  const conversations = useAppStore(selectFilteredConversations);
  const searchQuery = useAppStore(s => s.searchQuery);
  const setSearchQuery = useAppStore(s => s.setSearchQuery);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [showSearch, setShowSearch] = React.useState(false);
  const searchRef = React.useRef<TextInput>(null);

  const openSearch = () => {
    setShowSearch(true);
    setTimeout(() => searchRef.current?.focus(), 100);
  };
  const closeSearch = () => { setShowSearch(false); setSearchQuery(''); };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-[#121212]" edges={['top']}>

      {/* Header */}
      <View className="flex-row items-center px-4 py-2 gap-2 border-b border-gray-100 dark:border-[#2a2a2a]">
        {showSearch ? (
          <>
            <View className="flex-1 flex-row items-center bg-gray-100 dark:bg-[#2a2a2a] rounded-full px-3 py-2 gap-2">
              <Search size={15} color="#9ca3af" />
              <TextInput
                ref={searchRef}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search in messages…"
                placeholderTextColor="#9ca3af"
                className="flex-1 text-sm text-gray-900 dark:text-white"
                autoCapitalize="none"
                returnKeyType="search"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <X size={14} color="#9ca3af" />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity onPress={closeSearch} className="ml-1">
              <Text className="text-sm text-gray-500 dark:text-gray-400 font-medium">Cancel</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text className="flex-1 text-[18px] font-semibold text-gray-900 dark:text-white">
              Messages
            </Text>
            <TouchableOpacity onPress={openSearch} className="p-2 rounded-full" hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Search size={21} color={isDark ? '#9ca3af' : '#6b7280'} />
            </TouchableOpacity>
          </>
        )}
      </View>

      {/* List */}
      <FlatList
        data={conversations}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <ConversationItem item={item} />}
        ItemSeparatorComponent={() => (
          <View className="h-px bg-gray-50 dark:bg-[#1e1e1e] mx-4" style={{ marginLeft: 76 }} />
        )}
        ListEmptyComponent={() => (
          <View className="flex-1 items-center justify-center py-20 gap-3">
            <View className="w-16 h-16 rounded-full bg-gray-100 dark:bg-[#2a2a2a] items-center justify-center">
              <MessageSquare size={28} color="#9ca3af" />
            </View>
            <Text className="text-sm text-gray-400 dark:text-gray-500">
              {searchQuery ? `No results for "${searchQuery}"` : 'No messages'}
            </Text>
          </View>
        )}
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        removeClippedSubviews={false}
        contentContainerStyle={{ flexGrow: 1 }}
      />
    </SafeAreaView>
  );
}
