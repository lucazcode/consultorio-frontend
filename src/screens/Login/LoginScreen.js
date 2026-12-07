import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import PropTypes from 'prop-types';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Input } from '../../components';
import { APP_INFO } from '../../constants/options';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../navigation/routes';
import { BORDER_RADIUS, COLORS, SIZES, SPACING, TYPOGRAPHY } from '../../theme';

export default function LoginScreen({ navigation }) {
  const { entrar, entrando } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState('');

  const handleLogin = async () => {
    setErro('');

    if (!email.trim() || !senha) {
      setErro('Informe e-mail e senha para entrar.');
      return;
    }

    try {
      await entrar(email, senha);
      navigation.replace(ROUTES.DASHBOARD);
    } catch (error) {
      setErro(error.message || 'Não foi possível entrar. Tente novamente.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandContainer}>
            <View style={styles.logoBadge}>
              <Ionicons name="leaf-outline" size={SIZES.ICON_XL} color={COLORS.SURFACE} />
            </View>
            <Text style={styles.appName}>{APP_INFO.NAME}</Text>
            <Text style={styles.appSubtitle}>{APP_INFO.SUBTITLE}</Text>
          </View>

          <Card style={styles.formCard}>
            <Text style={styles.formTitle}>Acesso ao consultório</Text>
            <Text style={styles.formDescription}>
              Informe suas credenciais para gerenciar seus pacientes.
            </Text>

            <Input
              label="E-mail"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                setErro('');
              }}
              placeholder="profissional@consultorio.com"
              keyboardType="email-address"
              autoCapitalize="none"
              leftIconName="mail-outline"
              accessibilityLabel="Campo de e-mail"
            />

            <Input
              label="Senha"
              value={senha}
              onChangeText={(text) => {
                setSenha(text);
                setErro('');
              }}
              placeholder="Digite sua senha"
              secureTextEntry={!mostrarSenha}
              autoCapitalize="none"
              leftIconName="lock-closed-outline"
              rightIconName={mostrarSenha ? 'eye-off-outline' : 'eye-outline'}
              onRightIconPress={() => setMostrarSenha((prev) => !prev)}
              rightIconLabel={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
              accessibilityLabel="Campo de senha"
            />

            {erro ? (
              <Text style={styles.errorText} accessibilityLiveRegion="polite">
                {erro}
              </Text>
            ) : null}

            <Button
              title="Entrar"
              onPress={handleLogin}
              variant="primary"
              iconName="log-in-outline"
              loading={entrando}
              style={styles.submitButton}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

LoginScreen.propTypes = {
  navigation: PropTypes.shape({
    replace: PropTypes.func.isRequired,
  }).isRequired,
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.LG,
  },
  brandContainer: {
    alignItems: 'center',
    marginBottom: SPACING.XL,
  },
  logoBadge: {
    width: SIZES.AVATAR_LG + SPACING.MD,
    height: SIZES.AVATAR_LG + SPACING.MD,
    borderRadius: BORDER_RADIUS.LG,
    backgroundColor: COLORS.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.SM,
  },
  appName: {
    ...TYPOGRAPHY.TITLE_LG,
    color: COLORS.PRIMARY,
  },
  appSubtitle: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
    marginTop: SPACING.XXS,
    textAlign: 'center',
  },
  formCard: {
    padding: SPACING.LG,
  },
  formTitle: {
    ...TYPOGRAPHY.TITLE_SM,
    marginBottom: SPACING.XXS,
  },
  formDescription: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.TEXT_SECONDARY,
    marginBottom: SPACING.LG,
  },
  errorText: {
    ...TYPOGRAPHY.BODY_SM,
    color: COLORS.ERROR,
    marginBottom: SPACING.SM,
  },
  submitButton: {
    marginTop: SPACING.XS,
  },
});
