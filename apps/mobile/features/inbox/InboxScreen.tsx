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
import { formatConversationTimestamp } from '@sms-app/core';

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

  const handlePress = () => {
    useAppStore.getState().setActiveConversation(item.id);
    router.push(`/conversation/${item.id}`);
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      className="flex-row items-center px-4 py-3 gap-3 bg-white dark:bg-[#121212]"
    >
      <Avatar initials={item.avatarInitials} color={item.avatarColor} />

      <View className="flex-1 min-w-0">
        {/* Name + time */}
        <View className="flex-row items-baseline justify-between mb-0.5">
          <Text
            className={`text-[15px] flex-1 mr-2 leading-tight ${hasUnread ? 'font-semibold text-gray-900 dark:text-white' : 'font-normal text-gray-800 dark:text-gray-200'}`}
            numberOfLines={1}
          >
            {item.senderName}
          </Text>
          <Text className={`text-xs flex-shrink-0 ${hasUnread ? 'text-[#16a34a] font-medium' : 'text-gray-400 dark:text-gray-500'}`}>
            {formatConversationTimestamp(item.lastMessageTimestamp)}
          </Text>
        </View>

        {/* Preview + badge */}
        <View className="flex-row items-center justify-between">
          <Text
            className={`text-[13px] flex-1 mr-2 leading-snug ${hasUnread ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400 dark:text-gray-500'}`}
            numberOfLines={1}
          >
            {item.lastMessagePreview}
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
        contentContainerStyle={{ flexGrow: 1 }}
      />
    </SafeAreaView>
  );
}
