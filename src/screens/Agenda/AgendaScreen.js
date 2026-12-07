import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Header } from '../../components';
import { COLORS, SPACING, TYPOGRAPHY } from '../../theme';

export default function AgendaScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Agenda" onBack={() => navigation.goBack()} />
      <View style={styles.content}>
        <Text style={styles.message}>Em breve</Text>
      </View>
    </SafeAreaView>
  );
}

AgendaScreen.propTypes = {
  navigation: PropTypes.shape({
    goBack: PropTypes.func.isRequired,
  }).isRequired,
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.LG,
  },
  message: {
    ...TYPOGRAPHY.TITLE_MD,
    color: COLORS.TEXT_SECONDARY,
  },
});
