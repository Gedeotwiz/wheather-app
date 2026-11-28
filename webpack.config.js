const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const dotenv = require('dotenv');
const env = dotenv.config().parsed || {};

module.exports = {
  entry: './src/main.js',
  output: {
    filename: 'bundle.[contenthash].js',
    path: path.resolve(__dirname, 'dist'),
    publicPath: './',
    clean: true,
  },
  devServer: { static: './dist', port: 8080, open: true, hot: true },
  plugins: [
    new HtmlWebpackPlugin({ template: './src/index.html' }),
    new (require('webpack').DefinePlugin)({
      'process.env.VISUAL_CROSSING_API_KEY': JSON.stringify(env.VISUAL_CROSSING_API_KEY || ''),
    }),
  ],
  module: { rules: [{ test: /\.css$/i, use: ['style-loader', 'css-loader'] }] },
};
