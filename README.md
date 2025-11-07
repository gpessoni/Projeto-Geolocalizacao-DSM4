## Cadastro com Geolocalização Automática

Projeto desenvolvido para a FACULDADE DE TECNOLOGIA DE FRANCA – "Dr. THOMAZ NOVELINO" por Gabriel Pessoni.

### Visão Geral

Aplicativo móvel construído com Expo/React Native que permite cadastrar usuários e visualizar automaticamente seus endereços em um mapa, utilizando geolocalização obtida a partir de CEP ou endereço completo.

### Módulo `Maps`

O componente `src/pages/Maps.js` centraliza a experiência de cadastro e visualização geográfica:

- **Alternância entre abas**: Botões "Cadastro" e "Mapa" controlam a visualização (`viewMode`), garantindo que apenas um painel seja exibido por vez.

- **Busca de endereço via CEP**: Ao informar o CEP, a função `handleCepSearch` consulta a API pública ViaCEP e preenche automaticamente rua, cidade e estado. Caso o CEP seja inválido ou não encontrado, o usuário recebe alertas informativos.

- **Cadastro de usuários**: O formulário exige nome e número do endereço, além dos campos preenchidos manualmente ou via CEP. A função `handleSubmit` valida os dados, gera a string de endereço para exibição e usa `Location.geocodeAsync` para obter latitude e longitude.

- **Armazenamento em memória**: Os cadastros são armazenados no estado local (`usuarios`). Cada registro inclui identificador único, nome, endereço formatado e coordenadas.

- **Atualização do mapa**: Após um cadastro, a região do mapa (`region`) é atualizada para centralizar nas coordenadas recém-geocodificadas e a interface alterna para a aba "Mapa".

- **Exibição no mapa**: Utilizando `react-native-maps`, o componente apresenta a localização atual do dispositivo (quando a permissão é concedida) e todos os marcadores dos usuários cadastrados. Cada marcador exibe o nome e o endereço formatado no `description`.

- **Feedback ao usuário**: Indicadores de carregamento (`ActivityIndicator`) e mensagens com `Alert` garantem retorno visual durante a busca por CEP e a geocodificação.

Esses recursos combinados permitem cadastrar rapidamente pessoas, localizar seus endereços e visualizar tudo em um mapa interativo.

