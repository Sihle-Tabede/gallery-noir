import { Component } from 'react';
import { site } from '../../config/site';

/** Shows a way forward instead of a blank page when a page fails. Clears when `resetKey` changes. */
export class ErrorBoundary extends Component {
  state = { failed: false, resetKey: this.props.resetKey };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  static getDerivedStateFromProps(props, state) {
    return props.resetKey === state.resetKey ? null : { failed: false, resetKey: props.resetKey };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="container section">
        <div className="empty-state" role="alert">
          <p className="eyebrow">Something went wrong</p>
          <h1 className="h1">This page could not be shown.</h1>
          <p className="lead">Reloading usually fixes it. If it does not, write to {site.email}.</p>
          <button type="button" className="button button--primary button--lg" onClick={() => window.location.reload()}>Reload the page</button>
        </div>
      </section>
    );
  }
}
